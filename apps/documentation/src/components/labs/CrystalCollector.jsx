import React,{useEffect,useRef} from 'react';
import {mountCrystalCollector} from '../../../../../examples/01-beginner/crystal-collector/view.mjs';
import {mountThreeRenderer} from '../../../../../examples/01-beginner/crystal-collector/three-renderer.mjs';
import '../../../../../examples/01-beginner/crystal-collector/styles.css';
export default function CrystalCollector(){const host=useRef(null);useEffect(()=>mountCrystalCollector(host.current,mountThreeRenderer),[]);return <div ref={host}/>;}
