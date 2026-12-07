import Calculator from "@/components/Calculator";

export const metadata = {
  title: "Drywall Calculator: Sheets, Mud, Tape & Screws | Hard Hat Estimator",
  description: "How many sheets of drywall do you need? Enter the room size and get sheets, joint compound, tape and screws, with a cost total and a pro quote.",
  alternates: { canonical: "drywall/" },
  openGraph: { title: "Drywall Calculator: Sheets, Mud, Tape & Screws", description: "How many sheets of drywall do you need? Enter the room size and get sheets, joint compound, tape and screws, with a cost total and a pro quote.", url: "drywall/", images: [{ url: "og.png", width: 1200, height: 630 }] },
};

export default function Page() {
  return <Calculator id="drywall" />;
}
