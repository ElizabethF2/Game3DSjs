<?php

class model{
    public $colData; // array(centerX,centerY,centerZ,radius)
    public $mesh;
    function __construct($c,$m) {
       $this->colData = $c;
       $this->mesh = $m;
   }
   function colJS(){
       echo '[';
       foreach($this->colData as $v){
            echo $v.',';
       }
       echo '];';
   }
}

//  y  z
//  | /
//  |/___x

$models = array(
    "plane" => new model(array(50,0,50,25),array(0,0,0,   0,0,100,   100,0,0,   0,255,0,
                                                 0,0,100,   100,0,0, 100,0,100, 255,0,0)),
    "cube" => new model(array(10,10,10,10),array(0,0,0)),
);

if(isset($_GET['connect'])) {
    echo '$3DS.internal.renderServer = "http://'.$_SERVER['HTTP_HOST'].$_SERVER['SCRIPT_NAME'].'";';
    foreach($models as $k => $v){
        echo '$3DS.internal.collisionCache["'.$k.'"] = ';
        $v->colJS();
    }
    die('$3DS.internal.serverCallback()');
}

if(isset($_POST['sceneObj'])){

    $scene = json_decode($_POST['sceneObj']);
    $w = $scene->w;
    $h = $scene->h;
    $FOV = $scene->FOV;

    $im = imagecreatetruecolor($w, $h);
    $trns = imagecolorallocate($im, 255, 254, 253);
    imagecolortransparent($im, $trns);
    imagefilledrectangle($im, 0, 0, $w-1, $h-1, $trns);

    foreach($scene->models as $model){
        $m = $models[$model->id]->mesh;
        $xP = $model->xPos;
        $yP = $model->yPos;
        $zP = $model->zPos;
        for($i = 0; $i < count($m); $i += 12){
            $color = imagecolorallocate($im, $m[$i+9], $m[$i+10], $m[$i+11]);
            imagefilledpolygon($im, array(
                (((($m[$i]+$xP)*$FOV)/($FOV+$m[$i+2]+$zP))+($w/2)),(((($m[$i+1]+$yP)*$FOV)/($FOV+$m[$i+2]+$zP))+($h/2)),
                (((($m[$i+3]+$xP)*$FOV)/($FOV+$m[$i+5]+$zP))+($w/2)),(((($m[$i+4]+$yP)*$FOV)/($FOV+$m[$i+5]+$zP))+($h/2)),
                (((($m[$i+6]+$xP)*$FOV)/($FOV+$m[$i+8]+$zP))+($w/2)),(((($m[$i+7]+$yP)*$FOV)/($FOV+$m[$i+8]+$zP))+($h/2)),
            ), 3, $color);
        }
    }
    imagefttext($im, 13, 0, 105, 55, $color, './arial.ttf', 'PHP Manual');

    header('Content-Type: image/png');
    imagepng($im);
}

?>
