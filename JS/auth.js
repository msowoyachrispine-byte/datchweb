document.addEventListener("DOMContentLoaded",()=>{
 const $=id=>document.getElementById(id),loginForm=$("loginForm"),signupForm=$("signupForm"),notice=$("authNotice");
 const say=(msg,type="success")=>{notice.textContent=msg;notice.className="auth-notice show "+type;};
 const clear=()=>{notice.textContent="";notice.className="auth-notice";};
 function show(mode){clear();const login=mode==="login";loginForm.hidden=!login;signupForm.hidden=login;$("loginTab").classList.toggle("active",login);$("signupTab").classList.toggle("active",!login);$("loginTab").setAttribute("aria-selected",String(login));$("signupTab").setAttribute("aria-selected",String(!login));}
 $("loginTab").addEventListener("click",()=>show("login"));$("signupTab").addEventListener("click",()=>show("signup"));$("toSignup").addEventListener("click",()=>show("signup"));$("toLogin").addEventListener("click",()=>show("login"));
 loginForm.addEventListener("submit",e=>{e.preventDefault();say("Authentication is not connected yet. Connect this form to Supabase Auth before using real accounts.","error");});
 signupForm.addEventListener("submit",e=>{e.preventDefault();if(!signupForm.reportValidity())return;if($("signupPassword").value!==$("confirmPassword").value){say("The passwords do not match.","error");return;}say("Registration preview only. No account or password has been stored. Connect Supabase Auth to enable registration.","error");});
 const mode=new URLSearchParams(location.search).get("mode");if(mode==="signup")show("signup");
});
