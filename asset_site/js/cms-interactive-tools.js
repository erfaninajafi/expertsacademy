/* EA_COMPONENT_LIBRARY_EXPANSION_V3 — local, no network, no dynamic code. */
(() => {
  'use strict';
  const start = () => {
    const timers = [];
    const locale = el => (el.closest('[lang]')?.lang || document.documentElement.lang || 'en').toLowerCase().startsWith('fa') ? 'fa-IR' : 'en-US';
    document.querySelectorAll('[data-ea-countdown][data-target]').forEach(el => {
      const target = Number(el.dataset.target) * 1000;
      const digits = el.querySelector('.ea-countdown__digits'), status = el.querySelector('[data-status]');
      if (!Number.isFinite(target) || !digits || !status) return;
      const keys = ['days','hours','minutes','seconds'];
      const cells = keys.map(k => el.querySelector(`[data-part="${k}"]`));
      if (cells.some(x => !x)) return;
      const fmt = new Intl.NumberFormat(locale(el), {useGrouping:false,minimumIntegerDigits:2});
      digits.hidden = false;
      timers.push(() => {
        const n = Math.max(0, Math.ceil((target - Date.now()) / 1000));
        [Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].forEach((v,i) => {const s=fmt.format(v); if(cells[i].textContent!==s) cells[i].textContent=s;});
        const message = n===0 ? el.dataset.expired || '' : '';
        if(status.textContent!==message) status.textContent=message;
        status.hidden = n!==0;
        return n>0;
      });
    });
    const tick = () => {for (let i=timers.length-1;i>=0;i--) if (!timers[i]()) timers.splice(i,1);};
    tick();
    if(timers.length) {const timer=setInterval(()=>{tick();if(!timers.length)clearInterval(timer);},250);}
    const number = raw => {
      const normalized=raw.trim().replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x06f0)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x0660)).replace(/٫/g,'.');
      if(!/^(?:\d{1,10}(?:\.\d{1,8})?|\.\d{1,8})$/.test(normalized)) return null;
      const n=Number(normalized); return Number.isFinite(n)&&n>=0&&n<=1e9?n:null;
    };
    document.querySelectorAll('[data-ea-calculator]').forEach(el => {
      const a=el.querySelector('[data-value="a"]'), b=el.querySelector('[data-value="b"]'), out=el.querySelector('[data-result]'), msg=el.querySelector('[data-message]'), reset=el.querySelector('[data-reset]');
      if(!a||!b||!out||!msg||!reset) return;
      const mode=el.dataset.operation, percent=mode==='percentage-of'||mode==='discount-price';
      if(!['percentage-of','discount-price','multiply-values','average-values'].includes(mode))return;
      const lang=locale(el), fa=lang==='fa-IR', fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:4});
      const update=()=>{
        const x=number(a.value),y=number(b.value),badA=x===null,badB=y===null||(percent&&y>100);
        a.setAttribute('aria-invalid',String(badA));b.setAttribute('aria-invalid',String(badB));
        if(badA||badB){out.textContent='—';msg.textContent=fa?(percent?'اعداد نامنفی وارد کنید؛ درصد باید بین صفر و ۱۰۰ باشد.':'اعداد نامنفی تا یک میلیارد وارد کنید.'):(percent?'Enter nonnegative numbers; percentage must be 0–100.':'Enter nonnegative numbers up to one billion.');msg.hidden=false;return;}
        const result=mode==='percentage-of'?x*(y/100):mode==='discount-price'?x*(1-y/100):mode==='multiply-values'?x*y:(x+y)/2;
        out.textContent=fmt.format(result)+(el.dataset.unit?' '+el.dataset.unit:''); msg.textContent='';msg.hidden=true;
      };
      a.disabled=b.disabled=reset.disabled=false;
      a.addEventListener('input',update);b.addEventListener('input',update);
      reset.addEventListener('click',()=>{a.value=a.defaultValue;b.value=b.defaultValue;update();});update();
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
