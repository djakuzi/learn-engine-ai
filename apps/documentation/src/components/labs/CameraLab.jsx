import React,{useEffect,useRef} from 'react';
import {mountCameraLab} from '../../../../../examples/01-beginner/camera-labs/view.mjs';
import '../../../../../examples/01-beginner/spatial-labs/styles.css';
export default function CameraLab({id}){const host=useRef(null);useEffect(()=>mountCameraLab(host.current,id),[id]);return <div ref={host}/>;}
