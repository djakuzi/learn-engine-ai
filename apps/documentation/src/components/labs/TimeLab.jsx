import React,{useEffect,useRef} from 'react';
import {mountTimeLab} from '../../../../../examples/01-beginner/time-labs/view.mjs';
import '../../../../../examples/01-beginner/spatial-labs/styles.css';
export default function TimeLab({id}){const host=useRef(null);useEffect(()=>mountTimeLab(host.current,id),[id]);return <div ref={host}/>;}
