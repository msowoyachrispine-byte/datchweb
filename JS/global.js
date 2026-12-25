document.addEventListener("DOMContentLoaded",()=>{
 document.querySelectorAll(".logo-image").forEach(img=>img.addEventListener("error",()=>{img.style.display="none";}));
 const toggle=document.getElementById("mobileMenu"),nav=document.getElementById("siteNav");
 if(toggle&&nav){toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});}
});
