document.addEventListener("DOMContentLoaded",()=>{
 const overlay=document.getElementById("feedbackOverlay"),close=document.getElementById("closeFeedback"),form=document.getElementById("feedbackForm");
 if(!overlay||!close||!form)return;
 let activeMs=0,last=Date.now(),shown=false;
 const tick=()=>{const now=Date.now();if(!document.hidden)activeMs+=now-last;last=now;if(activeMs>=180000&&!shown){shown=true;overlay.hidden=false;}};
 const timer=setInterval(tick,1000);
 const hide=()=>{overlay.hidden=true;};
 close.addEventListener("click",hide);
 overlay.addEventListener("click",e=>{if(e.target===overlay)hide();});
 form.addEventListener("submit",e=>{e.preventDefault();document.getElementById("feedbackStatus").textContent="Thank you. Feedback submission will be enabled when the secure backend is connected.";form.reset();setTimeout(hide,1800);});
});
