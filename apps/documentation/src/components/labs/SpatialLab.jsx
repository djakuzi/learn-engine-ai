import React,{useEffect,useRef} from 'react';
import {mountSpatialLab} from '../../../../../examples/01-beginner/spatial-labs/view.mjs';
import '../../../../../examples/01-beginner/spatial-labs/styles.css';
export default function SpatialLab({id}){const host=useRef(null);useEffect(()=>mountSpatialLab(host.current,id),[id]);return <div ref={host}/>;}
