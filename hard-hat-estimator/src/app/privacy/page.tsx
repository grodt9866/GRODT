import type { Metadata } from "next";
import { AMAZON_DISCLOSURE, BRAND } from "@/lib/brand";
import { Card, Footer, Page, TabBar, TopBar } from "@/components/ui";

export const metadata: Metadata = {
  title: "Privacy · Hard Hat Estimator",
  description: "What Hard Hat Estimator stores, what it shares, and how to delete it.",
};

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-2 text-base font-bold">{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p className="mb-3 text-[15px] leading-relaxed text-mute last:mb-0">{children}</p>;

export default function PrivacyPage() {
  return (
    <>
      <TopBar title="Privacy" />
      <Page>
        <Card>
          <H>The short version</H>
          <P>No accounts, no tracking, no ads. Your jobs, clients, prices and business details are saved only in this browser on this device. We never see them.</P>
        </Card>
        <Card>
          <H>What&apos;s stored on your device</H>
          <P>Jobs (client names, addresses, quotes and bids you log), your material prices, your business profile and logo, and small settings like the area you last searched. Clearing your browser data deletes them, so use <b>My Jobs → Back up</b> now and then.</P>
          <P>To delete everything, go to <b>My Jobs → Delete all data on this device</b>.</P>
        </Card>
        <Card>
          <H>What leaves your device</H>
          <P><b>Only what you send.</b> Quotes, bid requests and share images go wherever you send them (text, email, the share sheet). A bid request includes the project name, area, scope, notes, any quantities you choose, and your business name, phone and email — never your client&apos;s name, street address or your prices.</P>
          <P><b>Local Pros directory.</b> The app downloads the public list of approved pros from a published Google Sheet, so Google sees that request (like any website visit). Nothing about you or your jobs is sent.</P>
          <P><b>Links out.</b> Amazon, Google Maps, government bid boards and social links open those sites, which have their own privacy policies. {AMAZON_DISCLOSURE}</P>
        </Card>
        <Card>
          <H>Listed pros</H>
          <P>If you apply to the Local Pros directory, the business name, trades, city, phone, email, website and license number you submit are published publicly once approved. To change or remove a listing, message {BRAND.handle} on Instagram.</P>
        </Card>
        <p className="px-1 text-xs text-subtle">Last updated December 2026.</p>
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
