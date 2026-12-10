import { pageMeta } from "@/lib/seo";
import { AMAZON_DISCLOSURE, BRAND } from "@/lib/brand";
import { ANALYTICS, SIGNUP } from "@/lib/signup";
import { Card, Footer, Page, TabBar, TopBar } from "@/components/ui";

export const metadata = pageMeta("privacy/", "Privacy | Hard Hat Estimator", "What Hard Hat Estimator stores, what it shares, and how to delete it.");

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-2 text-base font-bold">{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p className="mb-3 text-[15px] leading-relaxed text-mute last:mb-0">{children}</p>;

export default function PrivacyPage() {
  return (
    <>
      <TopBar title="Privacy" />
      <Page>
        <Card>
          <H>The short version</H>
          <P>Hard Hat Estimator is run by Hard Hat Facts ({BRAND.handle}). No accounts and no tracking cookies in this app{ANALYTICS.cloudflareToken ? ", and only cookieless page counts" : ", and no analytics"} (Amazon may set its own cookies if you open one of our tool links). Your jobs, clients, prices and business details are saved only in this browser on this device, and we don&apos;t collect them. We don&apos;t sell or share personal information.</P>
        </Card>
        <Card>
          <H>What&apos;s stored on your device</H>
          <P>Jobs (client names, addresses, quotes and bids you log), your material prices, your business profile and logo, and small settings like the area you last searched. Clearing your browser data deletes them, so use <b>My Jobs → Back up</b> now and then.</P>
          <P>Backup files and PDF quotes contain your clients&apos; names and addresses and aren&apos;t encrypted, so keep them somewhere private.</P>
          <P>To delete everything, go to <b>My Jobs → Delete all data on this device</b>.</P>
        </Card>
        <Card>
          <H>What leaves your device</H>
          <P><b>Only what you send.</b> Quotes, bid requests and share images go wherever you send them (text, email, the share sheet). A bid request includes the project name, area, scope, notes, any quantities you choose, and your business name, phone and email — never your client&apos;s name, street address or your prices. Once you send something, the person who gets it keeps their copy; we can&apos;t recall it.</P>
          <P><b>Local Pros directory.</b> The app downloads the public list of approved pros from a published Google Sheet, so Google sees that request (like any website visit). Nothing about your jobs is sent.</P>
          {ANALYTICS.cloudflareToken && <P><b>Page counts.</b> We use Cloudflare Web Analytics to count visits to each page, so we know which calculators people use. It sets no cookies, doesn&apos;t follow you to other sites and doesn&apos;t build a profile of you. Cloudflare sees the page address, the site that sent you, your browser type and your IP address (used for a rough country, not stored with the visit). Nothing you type into the app is sent.</P>}
          {SIGNUP.buttondownUser && <P><b>Email sign-ups.</b> If you join the Pro waitlist{SIGNUP.tagging ? " or sign up for new-lead alerts" : ""}, your email address{SIGNUP.tagging ? " and the city and trades you pick" : ""} go to Buttondown, the service that sends our emails. We use them only to send what you signed up for, never sell them, and every email has an unsubscribe link. To be removed completely, unsubscribe or message us.</P>}
          <P><b>Hosting.</b> The app is served by GitHub Pages. Like any web host, GitHub sees your IP address and browser when you load the app; see GitHub&apos;s privacy statement.</P>
          <P><b>Links out.</b> Amazon, Google Maps, government bid boards and social links open those sites, which have their own privacy policies.</P>
        </Card>
        <Card>
          <H>Affiliate links</H>
          <P>{AMAZON_DISCLOSURE} Tool links marked Amazon are affiliate links: if you buy through one, we may earn a commission at no extra cost to you. Amazon may set its own cookies when you open the link.</P>
        </Card>
        <Card>
          <H>Listed pros</H>
          <P><b>Open jobs.</b> The open jobs lists are built every day from public building-permit records that New York City, Los Angeles, San Francisco and Seattle publish on their open data sites. It shows the building, the work and the dates on the filing, never anyone&apos;s name. Loading it sends a normal page request to this site and nothing else.</P>
          <P>If you apply to the Local Pros directory, your application goes through a Google Form and approved listings are published from a Google Sheet. The business name, trades, city, phone, email, website and license number you submit are published publicly once approved. To change or remove a listing, message {BRAND.handle} on Instagram; we aim to take listings down within 7 days. Only list a business you own or are allowed to list.</P>
        </Card>
        <Card>
          <H>Kids and questions</H>
          <P>The app is made for adults and isn&apos;t aimed at children under 13, and we don&apos;t knowingly collect information from them. A parent can message us to remove anything a child submitted. Questions about privacy? Message {BRAND.handle} on Instagram.</P>
        </Card>
        <p className="px-1 text-xs text-subtle">Last updated December 2026.</p>
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
