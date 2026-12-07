import React,{useEffect,useRef} from 'react';
import {mountObjectLab} from '../../../../../examples/01-beginner/object-labs/view.mjs';
import '../../../../../examples/01-beginner/spatial-labs/styles.css';
export default function ObjectLab({id}){const host=useRef(null);useEffect(()=>mountObjectLab(host.current,id),[id]);return <div ref={host}/>;}
