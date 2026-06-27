export const metadata = { title: "Privacy Policy" };

const sections = [
  {
    title: "1. What We Collect",
    body: "We collect information you provide when creating an account (name, email, profile photo via Clerk), content you upload (videos, comments, profile data), and usage data (watch history, likes, interactions). Payment data is handled entirely by Stripe — we never see your card details.",
  },
  {
    title: "2. How We Use Your Data",
    body: "We use your data to operate the platform, personalise your experience, process payments, send notifications you opt into, and improve our services. We do not sell your personal data to third parties.",
  },
  {
    title: "3. Authentication",
    body: "Authentication is powered by Clerk. Your login credentials are never stored by KickWatch directly. Please review Clerk's privacy policy at clerk.com for details on how they handle authentication data.",
  },
  {
    title: "4. Payments",
    body: "All payments are processed by Stripe. KickWatch receives only confirmation of payment and subscription status — never your raw card or bank details. Stripe's privacy policy applies to all payment processing.",
  },
  {
    title: "5. Video Hosting",
    body: "Videos are hosted via Mux. Mux processes and stores video content on our behalf. Viewing activity (play events, quality metrics) is collected by Mux for performance purposes. Please review Mux's privacy policy at mux.com.",
  },
  {
    title: "6. Cookies",
    body: "We use strictly necessary cookies for authentication sessions and platform functionality. We do not use advertising cookies or sell cookie data. You can control cookie settings in your browser at any time.",
  },
  {
    title: "7. Data Retention",
    body: "Account data is retained for as long as your account is active. Deleted accounts are removed within 30 days, except where retention is required by law. You may request deletion of your data at any time by contacting us.",
  },
  {
    title: "8. Your Rights",
    body: "Under GDPR and applicable laws, you have the right to access, correct, delete, or port your personal data. To exercise these rights, contact privacy@kickwatch.tv. We will respond within 30 days.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="px-4 md:px-8 py-10 max-w-3xl mx-auto">
      <div className="mb-10">
        <p className="text-xs font-black uppercase tracking-widest mb-2" style={{color:"#53FC18"}}>Legal</p>
        <h1 className="text-3xl font-black text-yt-text mb-2">Privacy Policy</h1>
        <p className="text-sm text-yt-sub">Last updated: June 2026 · We respect your privacy.</p>
      </div>

      <div className="space-y-6">
        {sections.map(({ title, body }) => (
          <div key={title} className="rounded-2xl p-5" style={{background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.07)"}}>
            <h2 className="font-bold text-yt-text mb-2">{title}</h2>
            <p className="text-sm text-yt-sub leading-relaxed">{body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 p-5 rounded-2xl text-sm" style={{background:"rgba(83,252,24,0.04)", border:"1px solid rgba(83,252,24,0.15)"}}>
        <p className="font-bold text-yt-text mb-1">Privacy enquiries</p>
        <p className="text-yt-sub">Contact our Data Protection team at <a href="mailto:privacy@kickwatch.tv" className="underline" style={{color:"#53FC18"}}>privacy@kickwatch.tv</a></p>
      </div>
    </div>
  );
}
