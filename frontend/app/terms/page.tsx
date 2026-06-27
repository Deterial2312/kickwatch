export const metadata = { title: "Terms of Service" };

const sections = [
  {
    title: "1. Eligibility",
    body: "KickWatch is strictly for users aged 18 and over. By accessing this platform you confirm you are of legal gambling age in your jurisdiction. We reserve the right to terminate accounts of users who misrepresent their age.",
  },
  {
    title: "2. Content Policy",
    body: "All content uploaded to KickWatch must relate to gambling, casino games, sports betting, or adjacent topics. Content that promotes illegal activity, targets minors, or violates applicable laws is strictly prohibited. We reserve the right to remove any content at our discretion.",
  },
  {
    title: "3. Responsible Gambling",
    body: "KickWatch is an entertainment platform. We do not facilitate real-money gambling. Content on this platform may depict gambling activity — always gamble responsibly. If you believe you have a gambling problem, please contact GamCare at www.gamcare.org.uk or call 0808 8020 133.",
  },
  {
    title: "4. Creator Monetisation",
    body: "Creators may monetise through affiliate links, platform subscriptions, and sponsorship deals. KickWatch takes a platform fee on affiliate-tracked revenue. All monetisation must comply with applicable advertising standards and be clearly disclosed to viewers.",
  },
  {
    title: "5. Premium Subscriptions",
    body: "Platform Premium and Creator subscriptions are billed via Stripe. Subscriptions auto-renew unless cancelled before the renewal date. No refunds are issued for partial billing periods. Cancellations take effect at the end of the current paid period.",
  },
  {
    title: "6. Intellectual Property",
    body: "You retain ownership of content you upload, but grant KickWatch a worldwide, royalty-free licence to host, display, and distribute that content on the platform. You may not upload content you do not have the rights to.",
  },
  {
    title: "7. Limitation of Liability",
    body: "KickWatch provides this platform 'as is' without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the platform. Our total liability shall not exceed the amount paid by you to KickWatch in the 12 months prior to the claim.",
  },
  {
    title: "8. Governing Law",
    body: "These terms are governed by the laws of England and Wales. Any disputes shall be resolved in the courts of England and Wales.",
  },
];

export default function TermsPage() {
  return (
    <div className="px-4 md:px-8 py-10 max-w-3xl mx-auto">
      <div className="mb-10">
        <p className="text-xs font-black uppercase tracking-widest mb-2" style={{color:"#53FC18"}}>Legal</p>
        <h1 className="text-3xl font-black text-yt-text mb-2">Terms of Service</h1>
        <p className="text-sm text-yt-sub">Last updated: June 2026 · 18+ only platform</p>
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
        <p className="font-bold text-yt-text mb-1">Questions?</p>
        <p className="text-yt-sub">Contact us at <a href="mailto:legal@kickwatch.tv" className="underline" style={{color:"#53FC18"}}>legal@kickwatch.tv</a></p>
      </div>
    </div>
  );
}
