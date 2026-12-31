// ponto de entrada do pacote da Three.js embutido na página (variável global V)
import * as THREE from 'three/webgpu';
import * as TSL from 'three/tsl';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {ao} from 'three/addons/tsl/display/GTAONode.js';
import {fxaa} from 'three/addons/tsl/display/FXAANode.js';
import {smaa} from 'three/addons/tsl/display/SMAANode.js';
import {RectAreaLightTexturesLib} from 'three/addons/lights/RectAreaLightTexturesLib.js';
export {THREE,TSL,bloom,ao,fxaa,smaa,RectAreaLightTexturesLib};
