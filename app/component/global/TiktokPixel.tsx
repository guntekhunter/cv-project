"use client";

import Script from "next/script";

export default function TikTokPixel() {
  return (
    <>
      {/* TikTok Pixel Base Code */}
      <Script id="tiktok-pixel" strategy="afterInteractive">
        {`
          !function (w, d, t) {
            w.TiktokAnalyticsObject = t;
            var ttq = w[t] = w[t] || [];
            ttq.methods = ["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie"];
            ttq.setAndDefer = function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}; 
            for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]); 
            ttq.instance=function(t){var e=ttq._i[t]||[];return function(n){ttq.push([t].concat(Array.prototype.slice.call(arguments,0)))}}; 
            ttq.load=function(e,n){
              var i="https://analytics.tiktok.com/i18n/pixel/events.js";
              ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,n=n||{};var o=d.createElement("script");
              o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t; 
              var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)}; 
            ttq.load('D2U5CJBC77U7TGIR8CVG'); // replace with your Pixel ID
            ttq.page();
          }(window, document, 'ttq');
        `}
      </Script>
    </>
  );
}
