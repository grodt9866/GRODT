import Calculator from "@/components/Calculator";

export const metadata = {
  title: "Paint Calculator: Gallons of Paint & Primer | Hard Hat Estimator",
  description: "How much paint do you need? Get gallons of wall and ceiling paint plus primer for any room, with a cost total.",
  alternates: { canonical: "paint/" },
  openGraph: { title: "Paint Calculator: Gallons of Paint & Primer", description: "How much paint do you need? Get gallons of wall and ceiling paint plus primer for any room, with a cost total.", url: "paint/", images: [{ url: "og.png", width: 1200, height: 630 }] },
};

export default function Page() {
  return <Calculator id="paint" />;
}
