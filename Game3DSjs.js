var $3DS = {
    requestTimeout: 2000,
    topScreenWidth: 400,
    bottomScreenWidth: 320,
    screenHeight: 240,
    pageWidth: 980,
    pageHeight: 650,
    defaultResoltionX: 160,
    defaultResoltionY: 120,
    renderFPS: 0,

    key: {
        up: 38,
        down: 40,
        left: 37,
        right: 39,
        A: 13
    },

    keyState: {
        up: false,
        down: false,
        left: false,
        right: false,
        A: false
    },

    remove: function(element) {
        return !!element.parentElement.removeChild(element);
    },

    error: function(msg){
        if(navigator.userAgent.indexOf('3DS')<0){
            console.error(msg);
        } else {
            window.alert(msg);
        }
    },

    loadScript: function(src, timeout){
        var tag = document.createElement('script');
        tag.src = src;
        if(timeout){
            setTimeout(function(){ if(tag.onerror){tag.onerror();};$3DS.remove(tag); },timeout)
        }
        document.head.appendChild(tag);
        tag.then = function(f){ tag.onload = function(){tag.onerror=false; setTimeout(function(){f();},0);}; return tag; };
        tag.fail = function(f){ tag.onerror = function(){setTimeout(function(){f();},0);}; return tag; };
        return tag;
    },

    createSprite: function(img,x,y,w,h){
        var sprite = document.createElement('img');
        sprite.src = img;
        sprite.style.position = 'absolute';
        sprite.xPos = x;
        sprite.style.left = x+'px';
        sprite.yPos = y;
        sprite.style.top = y+'px';
        if(w){ sprite.width = w; }
        if(h){ sprite.height = h; }
        sprite.iw = sprite.width;
        sprite.ih = sprite.height;
        sprite.rot = 0;

        sprite.set = function(x,y){
            sprite.xPos = x;
            sprite.yPos = y;
            sprite.style.left = sprite.xPos+'px';
            sprite.style.top = sprite.yPos+'px';
        }

        sprite.move = function(x,y){
            sprite.xPos += x;
            sprite.yPos += y;
            sprite.style.left = sprite.xPos+'px';
            sprite.style.top = sprite.yPos+'px';
        }

        sprite.setSize = function(w,h){
            sprite.style.height = (sprite.style.width = '');
            sprite.width = w;
            sprite.height = h;
        }

        sprite.resize = function(w,h){
            sprite.style.height = (sprite.style.width = '');
            sprite.width += w;
            sprite.height += h;
        }

        sprite.scale = function(w,h){
            sprite.style.height = (sprite.style.width = '');
            sprite.width *= w;
            sprite.height *= h;
        }

        sprite.setRotation = function(r){
            sprite.rot = r;
            sprite.style.webkitTransform = 'rotate('+sprite.rot+'deg)';
        }

        sprite.rotate = function(r){
            sprite.rot += r;
            sprite.style.webkitTransform = 'rotate('+sprite.rot+'deg)';
        }

        sprite.collidesWith = function(s) {
            var x1 = this.getBoundingClientRect().left;
            var y1 = this.getBoundingClientRect().top;
            var b1 = this.getBoundingClientRect().bottom;
            var r1 = this.getBoundingClientRect().right;
            var x2 = s.getBoundingClientRect().left;
            var y2 = s.getBoundingClientRect().top;
            var b2 = s.getBoundingClientRect().bottom;
            var r2 = s.getBoundingClientRect().right;

            if (b1 < y2 || y1 > b2 || r1 < x2 || x1 > r2) return false;
            return true;
        }

        document.body.appendChild(sprite);
        return sprite;
    },

    createText: function(txt,x,y,size,color,bg){
        var text = document.createElement('div');
        text.innerText = txt || '';
        text.style.position = 'absolute';
        text.xPos = x;
        text.style.left = x+'px';
        text.yPos = y;
        text.style.top = y+'px';
        text.style.fontSize = size || '';
        text.style.color = color || '';
        text.style.backgroundColor = bg || '';

        text.update = function(t){
            text.innerText = t;
        }

        text.set = function(x,y){
            text.style.left = x+'px';
            text.style.top = y+'px';
        }

        text.setSize = function(s){
            text.style.fontSize = s;
        }

        text.setColor = function(c){
            text.style.color = c;
        }

        text.setBackgroundColor = function(c){
            text.style.backgroundColor = c;
        }

        document.body.appendChild(text);
        return text;
    },

    defineModel: function(id, colArr, meshArr){
        if((colArr.length != 1)&&(colArr.length != 6)){
            $3DS.error('Collision array has wrong number of parameters.');
            return;
        }
        if(((meshArr.length-10)%4)!=0){
            $3DS.error('Mesh array has wrong number of parameters.');
            return;
        }
        $3DS.internal.collisionCache[id] = colArr;
        $3DS.internal.meshCache[id] = meshArr;
    },

    createScreen: function(x,y,w,h,rx,ry){
        var screen = document.createElement('canvas');
        screen.style.position = 'absolute';
        screen.style.left = x+'px';
        screen.style.top = y+'px';
        screen.style.width = w || $3DS.pageWidth+'px';
        screen.style.height = h || $3DS.pageHeight+'px';
        screen.width = rx || $3DS.defaultResoltionX;
        screen.height = ry || $3DS.defaultResoltionY;
        screen.depthbuffer = new Array(screen.width * screen.height);
        screen.isScreen = true;
        document.body.appendChild(screen);
        return screen;
    },


    render: function(scene, screen){
        var start = +new Date(),
            w = screen.width,
            h = screen.height
            ctx = screen.getContext('2d');
        ctx.clearRect(0,0,w,h);
        var backbuffer = ctx.getImageData(0,0,w,h);
        for (var i = 0; i < screen.depthbuffer.length; i++) {
            screen.depthbuffer[i] = 10000000;
        }
        scene.models.sort(function(a,b){ return b.zPos-a.zPos; });
        for(i in scene.models){
            if(!$3DS.internal.meshCache[scene.models[i].id]){
                $3DS.error("Can't render a remotely stored mesh locally.");
                return;
            }
            var rx = (h/scene.w), ry = (h/scene.h);
            var m = $3DS.internal.meshCache[scene.models[i].id],
                p1x = m[0], p1y = m[1], p1z = m[2], p2x = m[3], p2y = m[4], p2z = m[5];
            for(var k=6; k<m.length; k+=4){
                // Apply scale and rotation tranformations
                var pAx = scene.models[i].scale*(((p1y*Math.sin(scene.models[i].xRot)+p1z*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+p1x*Math.cos(scene.models[i].yRot))*Math.cos(scene.models[i].zRot)-
                            (p1y*Math.cos(scene.models[i].xRot)-p1z*Math.sin(scene.models[i].xRot))*Math.sin(scene.models[i].zRot)),
                    pAy = scene.models[i].scale*(((p1y*Math.sin(scene.models[i].xRot)+p1z*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+p1x*Math.cos(scene.models[i].yRot))*Math.sin(scene.models[i].zRot)+
                            (p1y*Math.cos(scene.models[i].xRot)-p1z*Math.sin(scene.models[i].xRot))*Math.cos(scene.models[i].zRot)),
                    pAz = scene.models[i].scale*(((p1y*Math.sin(scene.models[i].xRot)+p1z*Math.cos(scene.models[i].xRot))*
                          Math.cos(scene.models[i].yRot)-p1x*Math.sin(scene.models[i].yRot))),
                    pBx = scene.models[i].scale*(((p2y*Math.sin(scene.models[i].xRot)+p2z*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+p2x*Math.cos(scene.models[i].yRot))*Math.cos(scene.models[i].zRot)-
                            (p2y*Math.cos(scene.models[i].xRot)-p2z*Math.sin(scene.models[i].xRot))*Math.sin(scene.models[i].zRot)),
                    pBy = scene.models[i].scale*(((p2y*Math.sin(scene.models[i].xRot)+p2z*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+p2x*Math.cos(scene.models[i].yRot))*Math.sin(scene.models[i].zRot)+
                            (p2y*Math.cos(scene.models[i].xRot)-p2z*Math.sin(scene.models[i].xRot))*Math.cos(scene.models[i].zRot)),
                    pBz = scene.models[i].scale*(((m[k+1]*Math.sin(scene.models[i].xRot)+p2z*Math.cos(scene.models[i].xRot))*
                          Math.cos(scene.models[i].yRot)-p2x*Math.sin(scene.models[i].yRot))),
                    pCx = scene.models[i].scale*(((m[k+1]*Math.sin(scene.models[i].xRot)+m[k+2]*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+m[k]*Math.cos(scene.models[i].yRot))*Math.cos(scene.models[i].zRot)-
                            (m[k+1]*Math.cos(scene.models[i].xRot)-m[k+2]*Math.sin(scene.models[i].xRot))*Math.sin(scene.models[i].zRot)),
                    pCy = scene.models[i].scale*(((m[k+1]*Math.sin(scene.models[i].xRot)+m[k+2]*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+m[k]*Math.cos(scene.models[i].yRot))*Math.sin(scene.models[i].zRot)+
                            (m[k+1]*Math.cos(scene.models[i].xRot)-m[k+2]*Math.sin(scene.models[i].xRot))*Math.cos(scene.models[i].zRot)),
                    pCz = scene.models[i].scale*(((m[k+1]*Math.sin(scene.models[i].xRot)+m[k+2]*Math.cos(scene.models[i].xRot))*
                          Math.cos(scene.models[i].yRot)-m[k]*Math.sin(scene.models[i].yRot)));

                // Apply cammera translation
                pAx += scene.cX;   pAy += scene.cY;   pAz += scene.cZ;
                pBx += scene.cX;   pBy += scene.cY;   pBz += scene.cZ;
                pCx += scene.cX;   pCy += scene.cY;   pCz += scene.cZ;

                // Apply cammera rotation
                pAx = (((pAy*Math.sin(scene.crX)+pAz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pAx*Math.cos(scene.crY))*Math.cos(scene.crZ)-
                      (pAy*Math.cos(scene.crX)-pAz*Math.sin(scene.crX))*Math.sin(scene.crZ));
                pAy = (((pAy*Math.sin(scene.crX)+pAz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pAx*Math.cos(scene.crY))*Math.sin(scene.crZ)+
                      (pAy*Math.cos(scene.crX)-pAz*Math.sin(scene.crX))*Math.cos(scene.crZ));
                pAz = (((pAy*Math.sin(scene.crX)+pAz*Math.cos(scene.crX))*
                      Math.cos(scene.crY)-pAx*Math.sin(scene.crY)));
                pBx = (((pBy*Math.sin(scene.crX)+pBz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pBx*Math.cos(scene.crY))*Math.cos(scene.crZ)-
                      (pBy*Math.cos(scene.crX)-pBz*Math.sin(scene.crX))*Math.sin(scene.crZ));
                pBy = (((pBy*Math.sin(scene.crX)+pBz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pBx*Math.cos(scene.crY))*Math.sin(scene.crZ)+
                      (pBy*Math.cos(scene.crX)-pBz*Math.sin(scene.crX))*Math.cos(scene.crZ));
                pBz = (((pBy*Math.sin(scene.crX)+pBz*Math.cos(scene.crX))*
                      Math.cos(scene.crY)-pBx*Math.sin(scene.crY)));
                pCx = (((pCy*Math.sin(scene.crX)+pCz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pCx*Math.cos(scene.crY))*Math.cos(scene.crZ)-
                      (pCy*Math.cos(scene.crX)-pCz*Math.sin(scene.crX))*Math.sin(scene.crZ));
                pCy = (((pCy*Math.sin(scene.crX)+pCz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pCx*Math.cos(scene.crY))*Math.sin(scene.crZ)+
                      (pCy*Math.cos(scene.crX)-pCz*Math.sin(scene.crX))*Math.cos(scene.crZ));
                pCz = (((pCy*Math.sin(scene.crX)+pCz*Math.cos(scene.crX))*
                      Math.cos(scene.crY)-pCx*Math.sin(scene.crY)));

                // Apply translation transformations and calculate the perspective projection
                pAx = ((((pAx+scene.models[i].xPos)*scene.FOV)/(scene.FOV+pAz+scene.models[i].zPos))+(scene.w/2))*rx;
                pAy = ((((pAy+scene.models[i].yPos)*scene.FOV)/(scene.FOV+pAz+scene.models[i].zPos))+(scene.h/2))*ry;
                pBx = ((((pBx+scene.models[i].xPos)*scene.FOV)/(scene.FOV+pBz+scene.models[i].zPos))+(scene.w/2))*rx;
                pBy = ((((pBy+scene.models[i].yPos)*scene.FOV)/(scene.FOV+pBz+scene.models[i].zPos))+(scene.h/2))*ry;
                pCx = ((((pCx+scene.models[i].xPos)*scene.FOV)/(scene.FOV+pCz+scene.models[i].zPos))+(scene.w/2))*rx;
                pCy = ((((pCy+scene.models[i].yPos)*scene.FOV)/(scene.FOV+pCz+scene.models[i].zPos))+(scene.h/2))*ry;

                if(pAy > pBy) {
                    var tx = pBx, ty = pBy, tz = pBz;
                    pBx = pAx; pBy = pAy; pBz = pAz;
                    pAx = tx; pAy = ty; pAz = tz;
                }
                if(pBy > pCy) {
                    var tx = pBx, ty = pBy, tz = pBz;
                    pBx = pCx; pBy = pCy; pBz = pCz;
                    pCx = tx; pCy = ty; pCz = tz;
                }
                if(pAy > pBy) {
                    var tx = pBx, ty = pBy, tz = pBz;
                    pBx = pAx; pBy = pAy; pBz = pAz;
                    pAx = tx; pAy = ty; pAz = tz;
                }

                var dP1P2 = 0, dP1P3 = 0;
                if(pBy - pAy > 0) {
                    dP1P2 = (pBx - pAx) / (pBy - pAy);
                }
                if(pCy - pAy > 0) {
                    dP1P3 = (pCx - pAx) / (pCy - pAy);
                }

                var processScanLine = function(y,pAx,pAy,pAz,pBx,pBy,pBz,pCx,pCy,pCz,pDx,pDy,pDz,color){
                    var gradient1 = pAy != pBy ? (y - pAy) / (pBy - pAy) : 1;
                    var gradient2 = pCy != pDy ? (y - pCy) / (pDy - pCy) : 1;
                    var sx = (pAx + (pBx-pAx)*Math.max(0,Math.min(gradient1,1))) >> 0;
                    var ex = (pCx + (pDx-pCx)*Math.max(0,Math.min(gradient2,1))) >> 0;
                    if(ex<sx){ var t = sx; sx = ex; ex = t; }
                    var z1 = (pAz + (pBz-pAz)*Math.max(0,Math.min(gradient1,1)));
                    var z2 = (pCz + (pDz-pCz)*Math.max(0,Math.min(gradient2,1)));
                    for(var x = sx; x < ex; x++) {
                        var gradient = (x - sx) / (ex - sx);
                        var z = (z1 + (z2-z1)*Math.max(0,Math.min(gradient,1)));
                        if((x>=0)&&(y>=0)&&(x<w)&&(y<h)){
                            var i = ((x >> 0) + (y >> 0) * w);
                            if(screen.depthbuffer[i] < z){ continue; }
                            screen.depthbuffer[i] = z;
                            i*=4;
                            backbuffer.data[i] = parseInt(color.substr(1,2),16);
                            backbuffer.data[i+1] = parseInt(color.substr(3,2),16);
                            backbuffer.data[i+2] = parseInt(color.substr(5,2),16);
                            backbuffer.data[i+3] = 255;
                        }
                    }
                };

                if(dP1P2 > dP1P3) {
                    for(var y = pAy >> 0; y <= pCy >> 0; y++) {
                        if(y < pBy) {
                            processScanLine(y, pAx, pAy, pAz, pCx, pCy, pCz, pAx, pAy, pAz, pBx, pBy, pBz, m[k+3]);
                        } else {
                            processScanLine(y, pAx, pAy, pAz, pCx, pCy, pCz, pBx, pBy, pBz, pCx, pCy, pCz, m[k+3]);
                        }
                    }
                } else {
                    for(var y = pAy >> 0; y <= pCy >> 0; y++) {
                        if(y < pBy) {
                            processScanLine(y, pAx, pAy, pAz, pBx, pBy, pBz, pAx, pAy, pAz, pCx, pCy, pCz, m[k+3]);
                        } else {
                            processScanLine(y, pBx, pBy, pBz, pCx, pCy, pCz, pAx, pAy, pAz, pCx, pCy, pCz, m[k+3]);
                        }
                    }
                }

                p1x = p2x;  p1y = p2y;    p1z = p2z;
                p2x = m[k]; p2y = m[k+1]; p2z = m[k+2];
            }
        }
        ctx.putImageData(backbuffer, 0, 0);
        $3DS.renderFPS = 1000/(+new Date() - start + 1);
        if(screen.ivl){
            setTimeout(function(){ $3DS.render(scene,screen); }, 0);
        }
    },

    setRenderInterval: function(scene, screen){
        screen.ivl = true;
        $3DS.render(scene, screen);
    },

    clearRenderInterval: function(screen){
        screen.ivl = false;
    },

    wireframeRender: function(scene, screen, mode){
        var start = +new Date();
        var ctx = screen.getContext('2d');
        ctx.clearRect(0,0,screen.width,screen.height);
        if(mode==2){ scene.models.sort(function(a,b){ return b.zPos-a.zPos; } ); }
        for(var i in scene.models){
            if(!$3DS.internal.meshCache[scene.models[i].id]){
                $3DS.error("Can't render a remotely stored mesh locally.");
                return;
            }
            var rx = (screen.width/scene.w), ry = (screen.height/scene.h);
            var m = $3DS.internal.meshCache[scene.models[i].id],
                p1x = m[0], p1y = m[1], p1z = m[2], p2x = m[3], p2y = m[4], p2z = m[5];
            for(var k=6; k<m.length; k+=4){
                // Apply scale and rotation tranformations
                var pAx = scene.models[i].scale*(((p1y*Math.sin(scene.models[i].xRot)+p1z*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+p1x*Math.cos(scene.models[i].yRot))*Math.cos(scene.models[i].zRot)-
                            (p1y*Math.cos(scene.models[i].xRot)-p1z*Math.sin(scene.models[i].xRot))*Math.sin(scene.models[i].zRot)),
                    pAy = scene.models[i].scale*(((p1y*Math.sin(scene.models[i].xRot)+p1z*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+p1x*Math.cos(scene.models[i].yRot))*Math.sin(scene.models[i].zRot)+
                            (p1y*Math.cos(scene.models[i].xRot)-p1z*Math.sin(scene.models[i].xRot))*Math.cos(scene.models[i].zRot)),
                    pAz = scene.models[i].scale*(((p1y*Math.sin(scene.models[i].xRot)+p1z*Math.cos(scene.models[i].xRot))*
                          Math.cos(scene.models[i].yRot)-p1x*Math.sin(scene.models[i].yRot))),
                    pBx = scene.models[i].scale*(((p2y*Math.sin(scene.models[i].xRot)+p2z*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+p2x*Math.cos(scene.models[i].yRot))*Math.cos(scene.models[i].zRot)-
                            (p2y*Math.cos(scene.models[i].xRot)-p2z*Math.sin(scene.models[i].xRot))*Math.sin(scene.models[i].zRot)),
                    pBy = scene.models[i].scale*(((p2y*Math.sin(scene.models[i].xRot)+p2z*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+p2x*Math.cos(scene.models[i].yRot))*Math.sin(scene.models[i].zRot)+
                            (p2y*Math.cos(scene.models[i].xRot)-p2z*Math.sin(scene.models[i].xRot))*Math.cos(scene.models[i].zRot)),
                    pBz = scene.models[i].scale*(((m[k+1]*Math.sin(scene.models[i].xRot)+p2z*Math.cos(scene.models[i].xRot))*
                          Math.cos(scene.models[i].yRot)-p2x*Math.sin(scene.models[i].yRot))),
                    pCx = scene.models[i].scale*(((m[k+1]*Math.sin(scene.models[i].xRot)+m[k+2]*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+m[k]*Math.cos(scene.models[i].yRot))*Math.cos(scene.models[i].zRot)-
                            (m[k+1]*Math.cos(scene.models[i].xRot)-m[k+2]*Math.sin(scene.models[i].xRot))*Math.sin(scene.models[i].zRot)),
                    pCy = scene.models[i].scale*(((m[k+1]*Math.sin(scene.models[i].xRot)+m[k+2]*Math.cos(scene.models[i].xRot))
                            *Math.sin(scene.models[i].yRot)+m[k]*Math.cos(scene.models[i].yRot))*Math.sin(scene.models[i].zRot)+
                            (m[k+1]*Math.cos(scene.models[i].xRot)-m[k+2]*Math.sin(scene.models[i].xRot))*Math.cos(scene.models[i].zRot)),
                    pCz = scene.models[i].scale*(((m[k+1]*Math.sin(scene.models[i].xRot)+m[k+2]*Math.cos(scene.models[i].xRot))*
                          Math.cos(scene.models[i].yRot)-m[k]*Math.sin(scene.models[i].yRot)));

                // Apply cammera translation
                pAx += scene.cX;   pAy += scene.cY;   pAz += scene.cZ;
                pBx += scene.cX;   pBy += scene.cY;   pBz += scene.cZ;
                pCx += scene.cX;   pCy += scene.cY;   pCz += scene.cZ;

                // Apply cammera rotation
                pAx = (((pAy*Math.sin(scene.crX)+pAz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pAx*Math.cos(scene.crY))*Math.cos(scene.crZ)-
                      (pAy*Math.cos(scene.crX)-pAz*Math.sin(scene.crX))*Math.sin(scene.crZ));
                pAy = (((pAy*Math.sin(scene.crX)+pAz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pAx*Math.cos(scene.crY))*Math.sin(scene.crZ)+
                      (pAy*Math.cos(scene.crX)-pAz*Math.sin(scene.crX))*Math.cos(scene.crZ));
                pAz = (((pAy*Math.sin(scene.crX)+pAz*Math.cos(scene.crX))*
                      Math.cos(scene.crY)-pAx*Math.sin(scene.crY)));
                pBx = (((pBy*Math.sin(scene.crX)+pBz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pBx*Math.cos(scene.crY))*Math.cos(scene.crZ)-
                      (pBy*Math.cos(scene.crX)-pBz*Math.sin(scene.crX))*Math.sin(scene.crZ));
                pBy = (((pBy*Math.sin(scene.crX)+pBz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pBx*Math.cos(scene.crY))*Math.sin(scene.crZ)+
                      (pBy*Math.cos(scene.crX)-pBz*Math.sin(scene.crX))*Math.cos(scene.crZ));
                pBz = (((pBy*Math.sin(scene.crX)+pBz*Math.cos(scene.crX))*
                      Math.cos(scene.crY)-pBx*Math.sin(scene.crY)));
                pCx = (((pCy*Math.sin(scene.crX)+pCz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pCx*Math.cos(scene.crY))*Math.cos(scene.crZ)-
                      (pCy*Math.cos(scene.crX)-pCz*Math.sin(scene.crX))*Math.sin(scene.crZ));
                pCy = (((pCy*Math.sin(scene.crX)+pCz*Math.cos(scene.crX))
                      *Math.sin(scene.crY)+pCx*Math.cos(scene.crY))*Math.sin(scene.crZ)+
                      (pCy*Math.cos(scene.crX)-pCz*Math.sin(scene.crX))*Math.cos(scene.crZ));
                pCz = (((pCy*Math.sin(scene.crX)+pCz*Math.cos(scene.crX))*
                      Math.cos(scene.crY)-pCx*Math.sin(scene.crY)));

                // Apply translation transformations and calculate the perspective projection
                pAx = ((((pAx+scene.models[i].xPos)*scene.FOV)/(scene.FOV+pAz+scene.models[i].zPos))+(scene.w/2))*rx;
                pAy = ((((pAy+scene.models[i].yPos)*scene.FOV)/(scene.FOV+pAz+scene.models[i].zPos))+(scene.h/2))*ry;
                pBx = ((((pBx+scene.models[i].xPos)*scene.FOV)/(scene.FOV+pBz+scene.models[i].zPos))+(scene.w/2))*rx;
                pBy = ((((pBy+scene.models[i].yPos)*scene.FOV)/(scene.FOV+pBz+scene.models[i].zPos))+(scene.h/2))*ry;
                pCx = ((((pCx+scene.models[i].xPos)*scene.FOV)/(scene.FOV+pCz+scene.models[i].zPos))+(scene.w/2))*rx;
                pCy = ((((pCy+scene.models[i].yPos)*scene.FOV)/(scene.FOV+pCz+scene.models[i].zPos))+(scene.h/2))*ry;

                ctx.beginPath();
                ctx.moveTo(pAx,pAy);
                ctx.lineTo(pBx,pBy);
                ctx.lineTo(pCx,pCy);

                if(!mode){
                    ctx.lineTo(pAx,pAy);
                    ctx.lineWidth = 1;
                    ctx.strokeStyle = m[k+3];
                    ctx.stroke();
                } else {
                    ctx.fillStyle = m[k+3];
                    ctx.fill();
                }

                p1x = p2x;  p1y = p2y;    p1z = p2z;
                p2x = m[k]; p2y = m[k+1]; p2z = m[k+2];
            }
        }
        $3DS.renderFPS = 1000/(+new Date() - start + 1);
        if(screen.ivl){
            setTimeout(function(){ $3DS.wireframeRender(scene,screen,mode); }, 0);
        }
    },

    setWireframeRenderInterval: function(scene, screen, mode){
        screen.ivl = true;
        $3DS.wireframeRender(scene, screen, mode);
    },

    clearWireframeRenderInterval: function(screen){
        screen.ivl = false;
    },

    createScene: function(w,h,cFOV){
        var scene = {
                    w: w || $3DS.topScreenWidth,
                    h: h || $3DS.screenHeight,
                    FOV: cFOV || 90,
                    cX: 0,
                    cY: 0,
                    cZ: 0,
                    crX: 0,
                    crY: 0,
                    crZ: 0,
                    models: []
                    };
       scene.isScene = true;

       scene.setCamera = function(x,y,z){
            this.cX = x; this.cY = y; this.cZ = z;
       }

       scene.moveCamera = function(x,y,z){
            this.cX += x; this.cY += y; this.cZ += z;
       }

       scene.setRotation = function(x,y,z){
            this.crX = x; this.crY = y; this.crZ = z;
       }

       scene.rotateCamera = function(x,y,z){
            this.crX += x; this.crY += y; this.crZ += z;
       }

       scene.setFOV = function(f){
            this.FOV = f;
       }

       return scene;
    },

    createModel: function(scene,id,x,y,z, xr, yr, zr, sc){
        if((!scene.isScene)||(typeof $3DS.internal.collisionCache[id] === "undefined")){ return; }
        var model = {
                    id: id,
                    xPos: x || 0,
                    yPos: y || 0,
                    zPos: z || 0,
                    xRot: xr || 0,
                    yRot: yr || 0,
                    zRot: zr || 0,
                    scale: sc || 1,
                    isModel: true
                    };

        model.set = function(x,y,z){
            this.xPos = x; this.yPos = y; this.zPos = z;
        };

        model.move = function(x,y,z){
            this.xPos += x; this.yPos += y; this.zPos += z;
        };

        model.setRotation = function(x,y,z){
            this.xRot = x; this.yRot = y; this.zRot = z;
        };

        model.rotate = function(x,y,z){
            this.xRot += x; this.yRot += y; this.zRot += z;
        };

        model.setScale = function(s){
            this.scale = s;
        };

        model.resize = function(s){
            this.scale += s;
        };

        model.collidesWith = function(m){
            if(!m.isModel){ $3DS.error('Can not detect collision with a non-model.'); return; }
            if(($3DS.internal.collisionCache[this.id].length==1)&&($3DS.internal.collisionCache[m.id].length==1)){
                return (Math.sqrt((this.xPos-m.xPos)*(this.xPos-m.xPos)+(this.yPos-m.yPos)*(this.yPos-m.yPos)+(this.zPos-m.zPos)*(this.zPos-m.zPos))
                        <= (this.scale*$3DS.internal.collisionCache[this.id][0] + m.scale*$3DS.internal.collisionCache[m.id][0]));
            }
            if(($3DS.internal.collisionCache[this.id].length==6)&&($3DS.internal.collisionCache[m.id].length==6)){
                var xMin1 = this.xPos+this.scale*Math.min($3DS.internal.collisionCache[this.id][0],$3DS.internal.collisionCache[this.id][3]),
                    yMin1 = this.yPos+this.scale*Math.min($3DS.internal.collisionCache[this.id][1],$3DS.internal.collisionCache[this.id][4]),
                    zMin1 = this.zPos+this.scale*Math.min($3DS.internal.collisionCache[this.id][2],$3DS.internal.collisionCache[this.id][5]),
                    xMax1 = this.xPos+this.scale*Math.max($3DS.internal.collisionCache[this.id][0],$3DS.internal.collisionCache[this.id][3]),
                    yMax1 = this.yPos+this.scale*Math.max($3DS.internal.collisionCache[this.id][1],$3DS.internal.collisionCache[this.id][4]),
                    zMax1 = this.zPos+this.scale*Math.max($3DS.internal.collisionCache[this.id][2],$3DS.internal.collisionCache[this.id][5]),
                    xMin2 = m.xPos+m.scale*Math.min($3DS.internal.collisionCache[m.id][0],$3DS.internal.collisionCache[m.id][3]),
                    yMin2 = m.yPos+m.scale*Math.min($3DS.internal.collisionCache[m.id][1],$3DS.internal.collisionCache[m.id][4]),
                    zMin2 = m.zPos+m.scale*Math.min($3DS.internal.collisionCache[m.id][2],$3DS.internal.collisionCache[m.id][5]),
                    xMax2 = m.xPos+m.scale*Math.max($3DS.internal.collisionCache[m.id][0],$3DS.internal.collisionCache[m.id][3]),
                    yMax2 = m.yPos+m.scale*Math.max($3DS.internal.collisionCache[m.id][1],$3DS.internal.collisionCache[m.id][4]),
                    zMax2 = m.zPos+m.scale*Math.max($3DS.internal.collisionCache[m.id][2],$3DS.internal.collisionCache[m.id][5]);
                if( xMax1 < xMin2 || xMin1 > xMax2 ) return false;
                if( yMax1 < yMin2 || yMin1 > yMax2 ) return false;
                if( zMax1 < zMin2 || zMin1 > zMax2 ) return false;
                return true;
            }
            if($3DS.internal.collisionCache[this.id].length==6){
                var xMin = this.xPos+this.scale*Math.min($3DS.internal.collisionCache[this.id][0],$3DS.internal.collisionCache[this.id][3]),
                    yMin = this.yPos+this.scale*Math.min($3DS.internal.collisionCache[this.id][1],$3DS.internal.collisionCache[this.id][4]),
                    zMin = this.zPos+this.scale*Math.min($3DS.internal.collisionCache[this.id][2],$3DS.internal.collisionCache[this.id][5]),
                    xMax = this.xPos+this.scale*Math.max($3DS.internal.collisionCache[this.id][0],$3DS.internal.collisionCache[this.id][3]),
                    yMax = this.yPos+this.scale*Math.max($3DS.internal.collisionCache[this.id][1],$3DS.internal.collisionCache[this.id][4]),
                    zMax = this.zPos+this.scale*Math.max($3DS.internal.collisionCache[this.id][2],$3DS.internal.collisionCache[this.id][5]),
                    xP = m.xPos, yP = m.yPos, zP = m.zPos, rad = m.scale*$3DS.internal.collisionCache[m.id][0];
            } else {
                var xMin = m.xPos+m.scale*Math.min($3DS.internal.collisionCache[m.id][0],$3DS.internal.collisionCache[m.id][3]),
                    yMin = m.yPos+m.scale*Math.min($3DS.internal.collisionCache[m.id][1],$3DS.internal.collisionCache[m.id][4]),
                    zMin = m.zPos+m.scale*Math.min($3DS.internal.collisionCache[m.id][2],$3DS.internal.collisionCache[m.id][5]),
                    xMax = m.xPos+m.scale*Math.max($3DS.internal.collisionCache[m.id][0],$3DS.internal.collisionCache[m.id][3]),
                    yMax = m.yPos+m.scale*Math.max($3DS.internal.collisionCache[m.id][1],$3DS.internal.collisionCache[m.id][4]),
                    zMax = m.zPos+m.scale*Math.max($3DS.internal.collisionCache[m.id][2],$3DS.internal.collisionCache[m.id][5]),
                    xP = this.xPos, yP = this.yPos, zP = this.zPos, rad = this.scale*$3DS.internal.collisionCache[this.id][0];
            }
            if(Math.sqrt((xMin-xP)*(xMin-xP)+(yMin-yP)*(yMin-yP)+(zMin-zP)*(zMin-zP)) <= rad){ return true; }
            if(Math.sqrt((xMax-xP)*(xMax-xP)+(yMin-yP)*(yMin-yP)+(zMin-zP)*(zMin-zP)) <= rad){ return true; }
            if(Math.sqrt((xMin-xP)*(xMin-xP)+(yMax-yP)*(yMax-yP)+(zMin-zP)*(zMin-zP)) <= rad){ return true; }
            if(Math.sqrt((xMin-xP)*(xMin-xP)+(yMin-yP)*(yMin-yP)+(zMax-zP)*(zMax-zP)) <= rad){ return true; }
            if(Math.sqrt((xMax-xP)*(xMax-xP)+(yMax-yP)*(yMax-yP)+(zMin-zP)*(zMin-zP)) <= rad){ return true; }
            if(Math.sqrt((xMin-xP)*(xMin-xP)+(yMax-yP)*(yMax-yP)+(zMax-zP)*(zMax-zP)) <= rad){ return true; }
            if(Math.sqrt((xMax-xP)*(xMax-xP)+(yMin-yP)*(yMin-yP)+(zMax-zP)*(zMax-zP)) <= rad){ return true; }
            if(Math.sqrt((xMax-xP)*(xMax-xP)+(yMax-yP)*(yMax-yP)+(zMax-zP)*(zMax-zP)) <= rad){ return true; }
            return false;
        }

        scene.models.push(model);
        return model;
    },

    removeModel: function(scene, model){
        var i = scene.models.indexOf(model);
        if(i<0){ return false; }
        scene.models.splice(i,1);
        return true;
    },

    bind: function(ob, func, ev){
        if(typeof ob=='number' && (ob==$3DS.key.up || ob==$3DS.key.down || ob==$3DS.key.left || ob==$3DS.key.right || ob==$3DS.key.A)){
            if ((typeof ev=='string')&&(ev.toUpperCase().charAt(0)=='U')){
                if(ob==$3DS.key.up){ $3DS.internal.uuCB=func; }
                if(ob==$3DS.key.down){ $3DS.internal.duCB=func; }
                if(ob==$3DS.key.left){ $3DS.internal.luCB=func; }
                if(ob==$3DS.key.right){ $3DS.internal.ruCB=func; }
                if(ob==$3DS.key.A){ $3DS.internal.auCB=func; }
            } else {
                if(ob==$3DS.key.up){ $3DS.internal.udCB=func; }
                if(ob==$3DS.key.down){ $3DS.internal.ddCB=func; }
                if(ob==$3DS.key.left){ $3DS.internal.ldCB=func; }
                if(ob==$3DS.key.right){ $3DS.internal.rdCB=func; }
                if(ob==$3DS.key.A){ $3DS.internal.adCB=func; }
            }
            return true;
        }
        if(!ob.hasOwnProperty('onmousedown') || !ob.hasOwnProperty('onmouseup')){ return false; }
        if(ev.toUpperCase().charAt(0)=='U'){
            ob.onmouseup = func;
        } else {
            ob.onmousedown = func;
        }
        return true;
    },

    unbind: function(ob, ev){
        return $3DS.bind(ob, null, ev);
    },

    lockScreen: function(h,p){
        if($3DS.internal.screenLockInterval){ return; }
        h = h || 650;
        p = p || 0;
        var d = document.createElement('div');
        d.style.position = 'absolute';
        d.style.top = (h+290)+'px';
        d.style.left = p+'px';
        d.style.height = ($3DS.pageHeight*2)-parseInt(d.style.top);
        var c1 = document.createElement('input');
        c1.type = 'checkbox';
        d.appendChild(c1);
        d.appendChild(document.createElement('br'));
        var c2 = document.createElement('input');
        c2.type = 'checkbox';
        c2.onblur = function(){c2.focus()};
        d.appendChild(c2);
        d.appendChild(document.createElement('br'));
        var c3 = document.createElement('input');
        c3.type = 'checkbox';
        d.appendChild(c3);
        document.body.appendChild(d);
        d.style.opacity = '0';
        setTimeout(function(){d.ivl=setInterval(function(){window.scrollTo(0,h);},50);},0);
        $3DS.internal.screenLockInterval = d;
        return d;
    },

    unlockScreen: function(){
        if(!$3DS.internal.screenLockInterval){ return false; }
        clearInterval($3DS.internal.screenLockInterval.ivl);
        $3DS.remove($3DS.internal.screenLockInterval);
        return true;
    },

    lockScreenSimple: function(x,y){
        x = x || 0;
        y = y || $3DS.pageHeight;
        return setInterval(function(){ window.scrollTo(x,y); },0);
    },

    connectRenderServer: function(url){
        $3DS.internal.renderServer = false;
        $3DS.internal.collisionCache = {};
        var sc = document.createElement('script');
        sc.src = url+'?connect';
        document.head.appendChild(sc);
        setTimeout(function(){ $3DS.remove(sc); sc = null; }, $3DS.requestTimeout);
        return {
            then: function(callback){
                $3DS.internal.serverCallback = callback;
            }
        };
    },

    remoteRender: function(scene, screen){
        if(!$3DS.internal.renderServer){ return; }

        var frm = document.createElement('form');
        frm.action = $3DS.internal.renderServer;
        frm.method = 'POST';
        if(!screen.id){ $3DS.error('All screens must have unique IDs.'); return; }
        frm.target = screen.id;
        var inp = document.createElement('input');
        inp.name = 'sceneObj';
        inp.value = JSON.stringify(scene);
        frm.appendChild(inp);
        frm.submit();
        screen.width = scene.w;
        screen.height = scene.h;
        screen.style.border = 0;
    },

    setRemoteRenderInterval: function(scene, screen){
        var start = +new Date();
        screen.onload = function(){$3DS.renderFPS = 1000/(+new Date() - start + 1); start = +new Date(); $3DS.remoteRender(scene, screen); };
        $3DS.remoteRender(scene, screen);
    },

    clearRemoteRenderInterval: function(screen){
        screen.clearAttribute('onload');
    },

    createRemoteScreen: function(x,y,s,id){
        var screen = document.createElement('iframe');
        screen.id = id || 'screen'+Math.floor(Math.random()*10000000000);
        screen.style.position = 'absolute';
        screen.style.left = x+'px';
        screen.style.top = y+'px';
        var sc = s || (window.innerWidth/$3DS.bottomScreenWidth);
        screen.style.webkitTransform = 'scale('+sc+')';
        screen.isRemoteScreen = true;
        document.body.appendChild(screen);
        return screen;
    },

    setCookie: function(name,val,exp){
        exp = exp || new Date(8640000000000000).toUTCString();
        document.cookie = name+'='+val+';expires='+exp;
    },

    getCookie: function(name) {
        try {
            return document.cookie.split(name+'=')[1].split(';')[0];
        } catch(e) {
            return;
        }
    },

    deleteCookie: function(name) {
        document.cookie = name+"=d;expires="+new Date(0).toUTCString();
    },

    randInt: function(min,max){
        return Math.floor(Math.random()*(max-min+1))+min;
    },

    dist: function(){
        if(arguments.length==4){
            return Math.sqrt((arguments[0]-arguments[2])*(arguments[0]-arguments[2])+(arguments[1]-arguments[3])*(arguments[1]-arguments[3]));
        }
        return Math.sqrt((arguments[0]-arguments[3])*(arguments[0]-arguments[3])+
                         (arguments[1]-arguments[4])*(arguments[1]-arguments[4])+
                         (arguments[2]-arguments[5])*(arguments[2]-arguments[5]));
    },

    is3DS: function(){ return (navigator.userAgent.indexOf('3DS') >= 0); },

    loadOffline: function(code){
        var isLarge = false;
        if(code.length > $3DS.internal.offlineSize){
            isLarge = true;
            code = JSON.stringify(code);
            code = code.substr(1,code.length-2);
            code = code.replace(/<\/script>/g, '<\\/script>');
            var tempArr = ['<script>name="'+code.substr(0,$3DS.internal.offlineSize-100)+'"<\/script>']
            code = code.substr($3DS.internal.offlineSize-100);
            while(code.length > ($3DS.internal.offlineSize-100)){
                tempArr.push('<script>name+="'+code.substr(0,$3DS.internal.offlineSize-100)+'"<\/script>');
                code = code.substr($3DS.internal.offlineSize-100);
            }
            tempArr.push('<script>document.write(name+"'+code+'")<\/script>');
            code = tempArr;
        }
        if(Object.prototype.toString.call(code) === '[object Array]'){
            var spacer = '<script>';
            while(spacer.length < $3DS.internal.offlineSize){
                spacer += '/';
            }
            var nCode = function(code,i){
                if(i >= code.length){ return ''; }
                return 'data:text/html;,'+code[i]+spacer+'</script><script>window.location='+JSON.stringify(nCode(code,i+1)).replace(/<\/script>/g, '<\\/script>')+';</'+'script>';
            }
            code = nCode(code,0);
        } else {
            code = 'data:text/html;,'+code;
        }
        if(!isLarge){
            alert('The app will now load offline. It will remain accessible as long as it is in your history. For more information, tap Menu>Manual>History.');
        } else {
            alert('The app will now load accross multiple tabs. You will need to open each tab ONCE in order from left to right each time you want to load the app. If any of the tabs are removed from your history, you will not be able to load the app. For more information, tap Menu>Manual>History.');
        }
        window.location = code;
    },

    includeLib: function(libName){
        n = libName.toLowerCase()
        if(n=='3d'){
            return "CC={};MC={};function DM(i,c,m){CC[i]=c;MC[i]=m;}function SR(r,s){r=document.createElement('canvas');s=r.style;s.position='absolute';s.width='980px';s.height='650px';r.width=160;r.height=120;document.body.appendChild(r);return r;}function SC(){return {w:400,h:240,F:90,x:0,y:0,z:0,m:[]};}function CM(s,i,x,y,z,m){m={i:i,x:x|0,y:y|0,z:z|0};s.m.push(m);return m;}function RI(c,r,t,x,y,m,i,k,A,B,C,D,E,F,U,V,W,X,Y,Z){t=r.getContext('2d');t.clearRect(0,0,r.width,r.height);c.m.sort(function(a,b){return b.z-a.z;});for(i in c.m){x=(r.width/c.w);y=(r.height/c.h);m=MC[c.m[i].i];A=m[0];B=m[1];C=m[2];D=m[3];E=m[4];F=m[5];for(var k=6;k<m.length;k+=4){U=((((A+c.m[i].x)*c.F)/(c.F+C+c.m[i].z))+(c.w/2))*x;V=((((B+c.m[i].y)*c.F)/(c.F+C+c.m[i].z))+(c.h/2))*y;W=((((D+c.m[i].x)*c.F)/(c.F+F+c.m[i].z))+(c.w/2))*x;X=((((E+c.m[i].y)*c.F)/(c.F+F+c.m[i].z))+(c.h/2))*y;Y=((((m[k]+c.m[i].x)*c.F)/(c.F+m[k+2]+c.m[i].z))+(c.w/2))*x;Z=((((m[k+1]+c.m[i].y)*c.F)/(c.F+m[k+2]+c.m[i].z))+(c.h/2))*y;t.beginPath();t.moveTo(U,V);t.lineTo(W,X);t.lineTo(Y,Z);t.fillStyle=m[k+3];t.fill();A=D;B=E;C=F;D=m[k];E=m[k+1];F=m[k+2];}}setTimeout(function(){RI(c,r);},0);}function C3(a,b,A,B,s,p,n,x,O,P,Q,R,S,T,U,V,W,X,Y,Z,f){s=Math.sqrt;p=Math.pow;n=Math.min;x=Math.max;A=CC[a.i];B=CC[b.i];if((A.length==1)&&(B.length==1)){return (s(p((a.x-b.x),2)+p((a.y-b.y),2)+p((a.z-b.z),2))<=(A[0]+B[0]));}if((A.length==6)&&(B.length==6)){O=a.x+n(A[0],A[3]);P=a.y+n(A[1],A[4]);Q=a.z+n(A[2],A[5]);R=a.x+x(A[0],A[3]);S=a.y+x(A[1],A[4]);T=a.z+x(A[2],A[5]);U=b.x+n(B[0],B[3]);V=b.y+n(B[1],B[4]);W=b.z+n(B[2],B[5]);X=b.x+x(B[0],B[3]);Y=b.y+x(B[1],B[4]);Z=b.z+x(B[2],B[5]);return !(R<U||O>X||S<V||P>Y||T<W||Q>Z);}if(A.length==6){O=a.x+n(A[0],A[3]);P=a.y+n(A[1],A[4]);Q=a.z+n(A[2],A[5]);R=a.x+x(A[0],A[3]);S=a.y+x(A[1],A[4]);T=a.z+x(A[2],A[5]);U=B.x;V=B.y;W=B.z;X=B[0];}else{O=b.x+n(B[0],B[3]);P=m.y+n(B[1],B[4]);Q=m.z+n(B[2],B[5]);R=m.x+x(B[0],B[3]);S=m.y+x(B[1],B[4]);T=m.z+x(B[2],B[5]);U=a.x;V=a.y;W=a.z;X=A[0];}f=function(a,b,c){return s(p((a-U),2)+p((b-V),2)+p((c-W),2))<=X};return f(O,P,Q)||f(R,P,Q)||f(O,S,Q)||f(O,P,T)||f(R,S,Q)||f(O,S,T)||f(R,P,T)||f(R,S,T);}";
        }
        if(n=='2d'){
            return "function TS(t,s,c,T,S){T=document.createElement('div');T.innerHTML=t;S=T.style;S.fontSize=s+'em';S.color=c;S.position='absolute';T.g=function(){return [parseInt(S.left),parseInt(S.top)]};T.s=function(x,y){S.left=x+'px';S.top=y+'px'};document.body.appendChild(T);return T}function C2(a,b){a=a.getBoundingClientRect();b=b.getBoundingClientRect();return !(a.bottom<b.top||a.top>b.bottom||a.right<b.left||a.left>b.right)}";
        }
        if(n=='key'||n=='keystate'){
            return "dH=dV=bA=0;onkeydown=onkeyup=function(e,k,K){k=e.keyCode;K=e.type[3]!='u';if(k==37)dH=-+K;if(k==39)dH=+K;if(k==40)dV=-+K;if(k==38)dV=+K;if(k==13)bA=+K};";
        }

        return '';
    },

    internal: {
        offlineSize: 1000,
        renderServer: false,
        collisionCache: {},
        meshCache: {},
        keyUpdate: function(e){
            var charCode = e.charCode || e.keyCode;
            if(e.type=='keydown'){
                if(charCode == $3DS.key.up){
                    $3DS.keyState.up = true;
                    if(typeof $3DS.internal.udCB=="function"){ $3DS.internal.udCB(); }
                }else if(charCode == $3DS.key.down){
                    $3DS.keyState.down = true;
                    if(typeof $3DS.internal.ddCB=="function"){ $3DS.internal.ddCB(); }
                }else if(charCode == $3DS.key.left){
                    $3DS.keyState.left = true;
                    if(typeof $3DS.internal.ldCB=="function"){ $3DS.internal.ldCB(); }
                }else if(charCode == $3DS.key.right){
                    $3DS.keyState.right = true;
                    if(typeof $3DS.internal.rdCB=="function"){ $3DS.internal.rdCB(); }
                }else if(charCode == $3DS.key.A){
                    $3DS.keyState.A = true;
                    if(typeof $3DS.internal.adCB=="function"){ $3DS.internal.adCB(); }
                }
            }else if(e.type=='keyup'){
                if(charCode == $3DS.key.up){
                    $3DS.keyState.up = false;
                    if(typeof $3DS.internal.udCB=="function"){ $3DS.internal.uuCB(); }
                }else if(charCode == $3DS.key.down){
                    $3DS.keyState.down = false;
                    if(typeof $3DS.internal.duCB=="function"){ $3DS.internal.duCB(); }
                }else if(charCode == $3DS.key.left){
                    $3DS.keyState.left = false;
                    if(typeof $3DS.internal.luCB=="function"){ $3DS.internal.luCB(); }
                }else if(charCode == $3DS.key.right){
                    $3DS.keyState.right = false;
                    if(typeof $3DS.internal.ruCB=="function"){ $3DS.internal.ruCB(); }
                }else if(charCode == $3DS.key.A){
                    $3DS.keyState.A = false;
                    if(typeof $3DS.internal.auCB=="function"){ $3DS.internal.auCB(); }
                }
            }
        },
        start: function(){
            window.addEventListener('keydown', $3DS.internal.keyUpdate, false);
            window.addEventListener('keyup', $3DS.internal.keyUpdate, false);
        }
    }
};
$3DS.internal.start();
