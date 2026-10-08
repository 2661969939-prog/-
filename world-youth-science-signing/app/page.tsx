'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Point = { x: number; y: number };

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<Point | null>(null);
  const hasInkRef = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [signer, setSigner] = useState(1);

  const prepareCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const snapshot = hasInkRef.current ? canvas.toDataURL() : null;
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    const context = canvas.getContext('2d');
    if (!context) return;
    context.scale(ratio, ratio);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = '#102a46';
    context.lineWidth = 3.4;
    context.shadowColor = 'rgba(2, 36, 66, .16)';
    context.shadowBlur = 1.5;
    if (snapshot) {
      const image = new Image();
      image.onload = () => context.drawImage(image, 0, 0, rect.width, rect.height);
      image.src = snapshot;
    }
  }, []);

  useEffect(() => {
    prepareCanvas();
    const observer = new ResizeObserver(prepareCanvas);
    if (canvasRef.current) observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, [prepareCanvas]);

  const pointFromEvent = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const startDrawing = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    lastPointRef.current = pointFromEvent(event);
  };

  const draw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPointRef.current) return;
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nativeEvent = event.nativeEvent;
    const samples = nativeEvent.getCoalescedEvents?.() ?? [nativeEvent];
    context.beginPath();
    context.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    for (const sample of samples) {
      context.lineTo(sample.clientX - rect.left, sample.clientY - rect.top);
    }
    context.stroke();
    const finalSample = samples[samples.length - 1];
    lastPointRef.current = {
      x: finalSample.clientX - rect.left,
      y: finalSample.clientY - rect.top,
    };
    if (!hasInkRef.current) {
      hasInkRef.current = true;
      setHasInk(true);
    }
  };

  const stopDrawing = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    hasInkRef.current = false;
    setHasInk(false);
  };

  const submit = () => {
    if (!hasInk) return;
    setSubmitted(true);
    window.setTimeout(() => {
      setSigner((value) => value + 1);
      setSubmitted(false);
      hasInkRef.current = false;
      setHasInk(false);
      window.setTimeout(prepareCanvas, 20);
    }, 2600);
  };

  return (
    <main className="app-shell">
      <div className="aurora aurora-one" /><div className="aurora aurora-two" />
      <div className="bubble bubble-one" /><div className="bubble bubble-two" />
      <section className={`aqua-window ${submitted ? 'is-turning' : ''}`} aria-live="polite">
        <div className="window-bar" aria-hidden="true">
          <div className="traffic-lights"><span className="light red" /><span className="light amber" /><span className="light green" /></div>
          <div className="window-title">SIGNATURE TERMINAL · 签约终端</div>
          <div className="secure-pill"><span>◆</span> SECURE</div>
        </div>
        <div className="window-content">
          <header className="brand-header">
            <img className="brand-logo" src="/summit-mark.png" alt="世界青年科学家峰会标志" />
            <div>
              <p className="eyebrow">WORLD YOUNG SCIENTIST SUMMIT</p>
              <h1>世界青年科学家峰会签约系统</h1>
              <p className="certification"><span>✓</span> 通过国家信息安全等级保护三级及 ISO 18000 认证</p>
            </div>
            <div className="session-badge"><span className="pulse" />签约席位 {String(signer).padStart(2, '0')}</div>
          </header>
          <div className="metal-divider"><span /></div>
          <div className="step-row" aria-label="签约进度">
            <div className="step active"><b>1</b><span>手写签名</span></div><div className="step-line" />
            <div className={`step ${submitted ? 'active' : ''}`}><b>2</b><span>安全提交</span></div><div className="step-line" />
            <div className={`step ${submitted ? 'active' : ''}`}><b>3</b><span>签约完成</span></div>
          </div>
          <div className="paper-stack">
            <div className="paper-back paper-back-two" /><div className="paper-back paper-back-one" />
            <section className="signature-paper">
              {!submitted ? (
                <>
                  <div className="paper-heading">
                    <div><p className="paper-kicker">ELECTRONIC SIGNATURE</p><h2>请在下方白板区域签名</h2></div>
                    <div className="pen-status"><span>✦</span> 手写笔已就绪</div>
                  </div>
                  <div className="canvas-wrap">
                    <canvas ref={canvasRef} aria-label="手写签名区域" onPointerDown={startDrawing} onPointerMove={draw} onPointerUp={stopDrawing} onPointerCancel={stopDrawing} onPointerLeave={stopDrawing} />
                    {!hasInk && <div className="canvas-hint" aria-hidden="true"><span className="pen-glyph">✎</span><strong>按住鼠标并移动进行签名</strong><small>支持触控笔与触摸屏</small></div>}
                    <div className="signature-line"><span>SIGN HERE</span></div>
                  </div>
                  <div className="action-row">
                    <div className="privacy-note"><span className="lock">●</span> 您的签名数据已加密保护</div>
                    <button className="clear-button" type="button" onClick={clearCanvas} disabled={!hasInk}>↻&nbsp; 清除重签 / Clear</button>
                    <button className="submit-button" type="button" onClick={submit} disabled={!hasInk}><span>确认并提交 / Confirm &amp; Submit</span><b>›</b></button>
                  </div>
                </>
              ) : (
                <div className="success-state">
                  <div className="success-orb"><span>✓</span></div><p className="paper-kicker">SIGNATURE VERIFIED</p><h2>签约成功</h2>
                  <p>电子签名已安全存证，正在为下一位签约人自动翻页</p><div className="loading-track"><span /></div>
                </div>
              )}
            </section>
          </div>
          <footer><span>© 世界青年科学家峰会</span><span className="footer-center"><i /> 加密连接正常</span><span>智能签约服务终端</span></footer>
        </div>
      </section>
    </main>
  );
}
