import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const COLORS = ['#e94f64','#27a879','#3988e8','#f0b638']
const NAMES = ['قرمز','سبز','آبی','زرد']
const STARTS = [0,13,26,39]
const PRICE = { basic:'رایگان', pro:'۹۹٬۰۰۰ تومان' }

// A rounded-square 52-space race track, ordered clockwise.
const TRACK = (() => {
  const p=[]
  for(let x=1;x<=13;x++) p.push([x,0])
  for(let y=1;y<=13;y++) p.push([14,y])
  for(let x=13;x>=1;x--) p.push([x,14])
  for(let y=13;y>=1;y--) p.push([0,y])
  return p.slice(0,52)
})()
const SAFE = [0,8,13,21,26,34,39,47]
const homePos = (player, step) => {
  const lanes = [
    [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
    [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],
    [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],
    [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]]
  ]
  return lanes[player][Math.min(5,Math.max(0,step-52))]
}
const fresh = count => ({turn:0,players:Array.from({length:count},(_,p)=>({name:NAMES[p],pieces:[-1,-1,-1,-1],color:COLORS[p]})),dice:null,notice:'برای شروع تاس بریزید.',winner:null})

function App(){
  const [page,setPage]=useState('home')
  const [mode,setMode]=useState('basic')
  const [count,setCount]=useState(4)
  const [game,setGame]=useState(fresh(4))
  const [last,setLast]=useState(null)
  const pro=mode==='pro'
  const startGame=m=>{setMode(m);setGame(fresh(count));setLast(null);setPage('game')}
  const roll=()=>{
    if(game.winner!==null || game.dice!==null) return
    const d=Math.floor(Math.random()*6)+1
    const player=game.players[game.turn]
    const hasMove=player.pieces.some(v=>v===-1 ? d===6 : v<57 && v+d<=57)
    if(!hasMove){
      setGame(g=>({...g,turn:(g.turn+1)%g.players.length,dice:null,notice:`عدد ${d} آمد؛ حرکت مجاز ندارید. نوبت بازیکن بعدی.`}))
      return
    }
    setGame(g=>({...g,dice:d,notice:`عدد ${d} آمد! یکی از مهره‌های ${player.name} را انتخاب کنید.`}))
  }
  const movePiece=(idx)=>{
    if(game.dice===null || game.winner!==null) return
    const p=game.turn, d=game.dice
    const current=game.players[p].pieces[idx]
    if(current===undefined) return
    if(current===-1 && d!==6) return
    if(current>=0 && (current>=57 || current+d>57)) return

    const players=game.players.map(x=>({...x,pieces:[...x.pieces]}))
    const step=current===-1 ? 0 : current+d
    players[p].pieces[idx]=step
    let captured=false

    if(step<52){
      const abs=(STARTS[p]+step)%52
      if(!SAFE.includes(abs)){
        players.forEach((op,oi)=>{
          if(oi!==p){
            op.pieces=op.pieces.map(v=>{
              if(v>=0 && v<52 && (STARTS[oi]+v)%52===abs){captured=true;return -1}
              return v
            })
          }
        })
      }
    }

    const winner=players[p].pieces.every(v=>v===57)?p:null
    const extra=d===6 || captured
    const turn=extra?p:(p+1)%players.length
    const notice=winner!==null
      ? `🏆 ${players[p].name} برنده شد!`
      : captured
        ? 'مهره حریف را زدید؛ یک نوبت اضافه دارید.'
        : d===6
          ? '۶ آوردید؛ یک نوبت اضافه دارید.'
          : 'حرکت انجام شد؛ نوبت بعدی.'
    setGame({players,turn,dice:null,winner,notice})
  }
  const pieceCoords=(p,step,idx)=>{
    if(step===-1){
      const base=[[2.5,2.5],[11.5,2.5],[11.5,11.5],[2.5,11.5]][p]
      return [base[0]+(idx%2)*1.3,base[1]+Math.floor(idx/2)*1.3]
    }
    if(step>=52)return homePos(p,step)
    return TRACK[(STARTS[p]+step)%52]
  }
  const active=game.players[game.turn]
  return <div className={`app ${pro?'pro':''}`}>
    <header className="topbar">
      <button className="brand" onClick={()=>setPage('home')}><span className="brand-icon">●</span> منچ<span className="brand-sub">/ MANCH</span></button>
      <nav><button className={page==='home'?'selected':''} onClick={()=>setPage('home')}>خانه</button><button className={page==='game'&&mode==='basic'?'selected':''} onClick={()=>startGame('basic')}>بازی معمولی</button><button className={page==='game'&&mode==='pro'?'selected':''} onClick={()=>startGame('pro')}>بازی پرو ✦</button></nav>
      <span className="local-tag">● تک‌دستگاهی</span>
    </header>
    {page==='home'?<main className="landing">
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow">بازی کلاسیک، تجربه‌ای تازه</div><h1>یه تاس، چهار رنگ،<br/><em>کلی هیجان!</em></h1><p>منچ رو با دوستانت روی یک گوشی بازی کن. ساده شروع کن یا وارد دنیای پرزرق‌وبرق نسخه پرو شو.</p><div className="hero-actions"><button className="primary" onClick={()=>startGame('basic')}>شروع بازی رایگان ←</button><button className="secondary" onClick={()=>startGame('pro')}>تجربه نسخه پرو ✦</button></div><div className="hero-note">بدون ثبت‌نام · بدون نیاز به اینترنت پس از بارگذاری</div></div>
        <div className="hero-art"><div className="orbit o1"></div><div className="orbit o2"></div><div className="dice-hero">⚄</div><div className="floating f1">●</div><div className="floating f2">●</div><div className="floating f3">●</div><div className="art-caption">ROLL THE DICE<br/><b>MAKE YOUR MOVE</b></div></div>
      </section>
      <section className="features"><div><b>♟</b><strong>۲ تا ۴ بازیکن</strong><span>همه دور یک گوشی</span></div><div><b>⚄</b><strong>قوانین آشنا</strong><span>منچ دوست‌داشتنی</span></div><div><b>✦</b><strong>دو تجربه متفاوت</strong><span>معمولی یا پرو</span></div></section>
      <section className="plans"><div className="section-head"><div className="eyebrow">انتخاب با توست</div><h2>کدوم سبک بازیته؟</h2><p>هسته بازی در هر دو نسخه یکسان است؛ تفاوت در ظاهر و حس‌وحال بازی است.</p></div><div className="plan-grid">
        <article className="plan-card"><div className="plan-label">شروع راحت</div><h3>نسخه معمولی</h3><div className="price">{PRICE.basic}</div><p>یک تجربه ساده و سبک برای دورهمی‌های دوستانه.</p><ul><li>صفحه بازی مینیمال</li><li>حرکت‌های ساده و سریع</li><li>رنگ‌بندی استاندارد مهره‌ها</li><li>مناسب گوشی‌های معمولی</li></ul><button className="secondary full" onClick={()=>startGame('basic')}>بازی با نسخه معمولی</button></article>
        <article className="plan-card featured"><div className="popular">پیشنهاد ویژه ✦</div><div className="plan-label">تجربه ارتقایافته</div><h3>نسخه پرو</h3><div className="price">{PRICE.pro}</div><p>همان منچ، با جلوه‌های بصری چشمگیرتر و حس لوکس‌تر.</p><ul><li>تم نئونی و پس‌زمینه پویا</li><li>انیمیشن تاس و حرکت مهره‌ها</li><li>افکت درخشش و بازخورد حرکتی</li><li>رابط کاربری ویژه و پرجزئیات</li></ul><button className="primary full" onClick={()=>startGame('pro')}>تجربه نسخه پرو ✦</button><small>قیمت نمایشی و قابل تغییر؛ پرداخت واقعی فعال نیست.</small></article>
      </div></section>
      <footer>منچ © ۲۰۲۶ <span>ساخته‌شده برای بازی کنار هم</span></footer>
    </main>:<main className="game-page">
      <div className="game-heading"><div><div className="eyebrow">{pro?'MANCH PRO EXPERIENCE':'CLASSIC MODE'}</div><h1>میز بازی {pro?'پرو ✦':'معمولی'}</h1></div><div className="game-controls"><label>تعداد بازیکن <select value={count} onChange={e=>{setCount(+e.target.value);setGame(fresh(+e.target.value))}}><option value="2">۲ نفر</option><option value="3">۳ نفر</option><option value="4">۴ نفر</option></select></label><button className="reset" onClick={()=>setGame(fresh(count))}>↻ بازی جدید</button></div></div>
      <div className="game-layout">
        <section className="board-wrap"><div className="board">
          <div className="base base-red"><span>قرمز</span></div><div className="base base-green"><span>سبز</span></div><div className="base base-yellow"><span>زرد</span></div><div className="base base-blue"><span>آبی</span></div>
          <div className="track">{TRACK.map((pos,i)=><div key={i} className={`cell ${SAFE.includes(i)?'safe':''}`} style={{left:`${(pos[0]+.5)/15*100}%`,top:`${(pos[1]+.5)/15*100}%`}}>{SAFE.includes(i)?'✦':''}</div>)}</div>
          <div className="center-star">✦</div>
          {game.players.map((pl,p)=>pl.pieces.map((step,i)=>{const [x,y]=pieceCoords(p,step,i);const playable=p===game.turn&&game.dice!==null&&(step===-1?game.dice===6:step<57&&step+game.dice<=57);return <button key={`${p}-${i}`} aria-label={`مهره ${pl.name} ${i+1}`} onClick={()=>movePiece(i)} disabled={!playable} className={`piece ${playable?'can-move':''}`} style={{left:`${(x+.5)/15*100}%`,top:`${(y+.5)/15*100}%`,'--piece':pl.color}}>{i+1}</button>}))}
        </div></section>
        <aside className="game-side"><div className="turn-card"><div className="turn-label">نوبت بازیکن</div><div className="turn-player"><i style={{background:active.color}}></i>{active.name}</div><div className="turn-hint">{game.notice}</div><button className={`dice ${game.dice?'rolled':''}`} onClick={roll} disabled={game.dice!==null||game.winner!==null}>{game.dice??'⚄'}<small>{game.dice?'مهره قابل حرکت را انتخاب کن':'برای تاس زدن بزن'}</small></button>{game.winner!==null&&<button className="primary full" onClick={()=>setGame(fresh(count))}>شروع دوباره</button>}</div>
          <div className="players-card"><h3>بازیکنان</h3>{game.players.map((pl,p)=><div className={`player-row ${game.turn===p?'current':''}`} key={p}><i style={{background:pl.color}}></i><span>{pl.name}</span><b>{pl.pieces.filter(v=>v===57).length}/۴</b></div>)}</div><button className="back-link" onClick={()=>setPage('home')}>← بازگشت به صفحه اصلی</button>
        </aside>
      </div><div className="rules">راهنما: برای ورود مهره به مسیر ۶ بیاورید. روی مهره‌های قابل حرکت بزنید. ستاره‌ها خانه امن هستند. برای برد، هر ۴ مهره را به مقصد برسانید.</div>
    </main>}
  </div>
}
createRoot(document.getElementById('root')).render(<App/>)
