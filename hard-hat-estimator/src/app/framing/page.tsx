import Calculator from "@/components/Calculator";

export const metadata = {
  title: "Framing Calculator: Studs, Plates & Headers | Hard Hat Estimator",
  description: "How many studs for a wall? Get studs, plates and boards for wall framing at 16 or 24 inch on center, with a cost total.",
  alternates: { canonical: "framing/" },
  openGraph: { title: "Framing Calculator: Studs, Plates & Headers", description: "How many studs for a wall? Get studs, plates and boards for wall framing at 16 or 24 inch on center, with a cost total.", url: "framing/", images: [{ url: "og.png", width: 1200, height: 630 }] },
};

export default function Page() {
  return <Calculator id="framing" />;
}
