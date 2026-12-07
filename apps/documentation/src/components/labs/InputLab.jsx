import React,{useEffect,useRef} from 'react';
import {mountInputLab} from '../../../../../examples/01-beginner/input-labs/view.mjs';
import '../../../../../examples/01-beginner/spatial-labs/styles.css';
export default function InputLab({id}){const host=useRef(null);useEffect(()=>mountInputLab(host.current,id),[id]);return <div ref={host}/>;}
