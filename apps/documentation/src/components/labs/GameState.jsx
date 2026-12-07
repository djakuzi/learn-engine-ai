import React,{useEffect,useRef} from 'react';
import {mountGameState} from '../../../../../examples/01-beginner/game-state/view.mjs';
export default function GameState(){const host=useRef(null);useEffect(()=>mountGameState(host.current),[]);return <div ref={host}/>;}
