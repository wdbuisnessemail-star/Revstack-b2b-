export interface Env {
  ASSETS: Fetcher;
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact" && request.method === "POST") {
      const form = await request.formData();
      const name = String(form.get("name") || "").trim().slice(0,100);
      const email = String(form.get("email") || "").trim().slice(0,200);
      const message = String(form.get("message") || "").trim().slice(0,5000);
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        return new Response("Please provide a valid name, email and message.", {status:400});
      }
      if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
        return new Response("Contact service is not configured yet.", {status:503});
      }
      const sent = await fetch("https://api.resend.com/emails", {
        method:"POST",
        headers:{"Authorization":`Bearer ${env.RESEND_API_KEY}`,"Content-Type":"application/json"},
        body:JSON.stringify({
          from:env.CONTACT_FROM,to:[env.CONTACT_TO],
          reply_to:email,subject:`NORDMEX contact message from ${name}`,
          text:`Name: ${name}\nEmail: ${email}\n\n${message}`
        })
      });
      if (!sent.ok) return new Response("Message could not be sent. Please try again later.",{status:502});
      return new Response("Thank you. Your message has been sent.",{status:200,headers:{"Content-Type":"text/plain; charset=utf-8"}});
    }
    return env.ASSETS.fetch(request);
  }
};
