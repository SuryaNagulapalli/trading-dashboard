// src/components/Loader/Loader.js
import React from 'react';
import './Loader.css';

export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="loader-overlay">
      <div className="loader-box">
        <div className="loader-ring">
          <div></div><div></div><div></div><div></div>
        </div>
        <p className="loader-text">{text}</p>
      </div>
    </div>
  );
}

export function InlineLoader() {
  return (
    <div className="inline-loader">
      <span></span><span></span><span></span>
    </div>
  );
}
