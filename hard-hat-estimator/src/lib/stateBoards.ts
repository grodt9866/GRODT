/**
 * Official public bid boards and contractor license lookups, by state.
 * Researched Dec 2026 from official government sources. Where a link could not be
 * confirmed, it is a search (marked *Search) so the app never shows a dead link.
 */
export interface StateBoard {
  code: string;
  name: string;
  bids: string;
  bidsLabel: string;
  bidsSearch?: boolean;
  bids2?: string;
  bids2Label?: string;
  license?: string;
  licenseSearch?: boolean;
  licenseNote?: string;
}

export const FEDERAL: StateBoard = {
  "code": "US",
  "name": "United States (Federal)",
  "bids": "https://sam.gov/search/?index=opp",
  "bidsLabel": "SAM.gov Contract Opportunities",
  "licenseNote": "No federal contractor license; contractors register in SAM.gov. Licensing is handled by states and localities."
};

export const STATE_BOARDS: StateBoard[] = [
  {
    "code": "AL",
    "name": "Alabama",
    "bids": "https://alabamabuys.gov/",
    "bidsLabel": "Alabama Buys",
    "license": "https://genconbd.alabama.gov/search/",
    "licenseNote": "Licensing Board for General Contractors covers commercial work; residential home builders are licensed separately by the Home Builders Licensure Board (hblb.alabama.gov)."
  },
  {
    "code": "AK",
    "name": "Alaska",
    "bids": "https://aws.state.ak.us/OnlinePublicNotices/",
    "bidsLabel": "Alaska Online Public Notices",
    "bids2": "https://dot.alaska.gov/procurement/",
    "bids2Label": "DOT&PF Construction Bid Calendar",
    "license": "https://commerce.alaska.gov/web/cbpl/LicenseVerification"
  },
  {
    "code": "AZ",
    "name": "Arizona",
    "bids": "https://app.az.gov/",
    "bidsLabel": "Arizona Procurement Portal (APP)",
    "license": "https://www.google.com/search?q=Arizona%20contractor%20license%20lookup%20site%3A.gov",
    "licenseSearch": true
  },
  {
    "code": "AR",
    "name": "Arkansas",
    "bids": "https://sas.arkansas.gov/procurement/bid-opportunities/",
    "bidsLabel": "Office of State Procurement Bid Opportunities",
    "license": "https://portal.arkansas.gov/service/licensed-contractor-search"
  },
  {
    "code": "CA",
    "name": "California",
    "bids": "https://caleprocure.ca.gov/",
    "bidsLabel": "Cal eProcure (California State Contracts Register)",
    "bids2": "https://dot.ca.gov/programs/procurement-and-contracts/bid-opportunities",
    "bids2Label": "Caltrans Bid Opportunities",
    "license": "https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/CheckLicense.aspx"
  },
  {
    "code": "CO",
    "name": "Colorado",
    "bids": "https://osc.colorado.gov/spco/solicitations",
    "bidsLabel": "ColoradoVSS (Colorado Vendor Self Service)",
    "bids2": "https://www.codot.gov/business/bidding",
    "bids2Label": "CDOT Highway & Bridge Construction Bidding",
    "license": "https://apps2.colorado.gov/dora/licensing/lookup/licenselookup.aspx",
    "licenseNote": "General contractors are licensed by city/county; state licenses electricians and plumbers."
  },
  {
    "code": "CT",
    "name": "Connecticut",
    "bids": "https://portal.ct.gov/DAS/CTSource/BidBoard",
    "bidsLabel": "CTsource Bid Board",
    "bids2": "https://portal.ct.gov/DAS/Construction-Services/BidBoard",
    "bids2Label": "DAS Construction Services Bid Board",
    "license": "https://www.elicense.ct.gov/Lookup/LicenseLookup.aspx",
    "licenseNote": "No general contractor license; Dept. of Consumer Protection registers major contractors, home improvement and new home construction contractors, and licenses trades."
  },
  {
    "code": "DE",
    "name": "Delaware",
    "bids": "https://mmp.delaware.gov/Bids/",
    "bidsLabel": "MyMarketplace",
    "license": "https://delpros.delaware.gov/OH_VerifyLicense",
    "licenseNote": "No statewide general contractor license (business license required from Division of Revenue); Division of Professional Regulation licenses electricians, plumbers and HVACR."
  },
  {
    "code": "DC",
    "name": "District of Columbia",
    "bids": "https://ocp.dc.gov/service/ocp-solicitations",
    "bidsLabel": "OCP Solicitations",
    "bids2": "https://dgs.dc.gov/page/active-solicitations",
    "bids2Label": "DGS Active Solicitations (construction/facilities)",
    "license": "https://dlcp.dc.gov/service/online-resources-0",
    "licenseNote": "Verify via DLCP's Scout license search; home improvement contractors need a DC Home Improvement Contractor license."
  },
  {
    "code": "FL",
    "name": "Florida",
    "bids": "https://vendor.myfloridamarketplace.com/",
    "bidsLabel": "MyFloridaMarketPlace Vendor Information Portal (Search Advertisements)",
    "bids2": "https://www.fdot.gov/contracts/lettings/letting-project-info.shtm",
    "bids2Label": "FDOT Letting & Project Information",
    "license": "https://www.myfloridalicense.com/wl11.asp"
  },
  {
    "code": "GA",
    "name": "Georgia",
    "bids": "https://ssl.doas.state.ga.us/gpr/",
    "bidsLabel": "Georgia Procurement Registry",
    "license": "https://verify.sos.ga.gov/verification/",
    "licenseNote": "Residential and General Contractors are licensed by the Secretary of State board; some specialty trades (e.g., roofers, painters) are not state-licensed."
  },
  {
    "code": "HI",
    "name": "Hawaii",
    "bids": "https://spo.hawaii.gov/for-vendors/bidding-opportunities",
    "bidsLabel": "HANDS / HIePRO Procurement Notices",
    "license": "https://mypvl.dcca.hawaii.gov/public-license-search/"
  },
  {
    "code": "ID",
    "name": "Idaho",
    "bids": "https://purchasing.idaho.gov/",
    "bidsLabel": "Idaho Division of Purchasing (IPRO / Luma)",
    "bids2": "https://dpw.idaho.gov/",
    "bids2Label": "Division of Public Works (state building construction bids)",
    "license": "https://dopl.idaho.gov/license-search",
    "licenseNote": "General contractors must register with DOPL; a Public Works Contractor License is required for public works bids."
  },
  {
    "code": "IL",
    "name": "Illinois",
    "bids": "https://www.bidbuy.illinois.gov/bso/",
    "bidsLabel": "BidBuy",
    "bids2": "https://cdb.illinois.gov/procurement/bidinformation.html",
    "bids2Label": "Capital Development Board Bid Information",
    "license": "https://idfpr.illinois.gov/checklicense.html",
    "licenseNote": "General contractors are licensed by city/county; state (IDFPR) licenses roofers, and IDPH licenses plumbers."
  },
  {
    "code": "IN",
    "name": "Indiana",
    "bids": "https://www.in.gov/idoa/procurement/current-business-opportunities/",
    "bidsLabel": "IDOA Current Business Opportunities",
    "license": "https://mylicense.in.gov/everification/",
    "licenseNote": "General contractors are licensed by city/county; state licenses plumbing contractors (Plumbing Commission)."
  },
  {
    "code": "IA",
    "name": "Iowa",
    "bids": "https://bidopportunities.iowa.gov/",
    "bidsLabel": "Iowa Bid Opportunities",
    "license": "https://dial.iowa.gov/licenses/building/contractors",
    "licenseNote": "Construction contractor registration (not a competency license) through DIAL; electricians and plumbers hold separate state licenses."
  },
  {
    "code": "KS",
    "name": "Kansas",
    "bids": "https://www.google.com/search?q=Kansas%20state%20procurement%20bid%20opportunities%20site%3A.gov",
    "bidsLabel": "Search Kansas state bid opportunities",
    "bidsSearch": true,
    "license": "https://ag.ks.gov/divisions/public-protection/resources/roofing-registration-directory",
    "licenseNote": "General contractors are licensed by city/county; the state only registers roofing contractors (Attorney General)."
  },
  {
    "code": "KY",
    "name": "Kentucky",
    "bids": "https://eprocurement.ky.gov/",
    "bidsLabel": "Kentucky eProcurement (VSS)",
    "license": "https://dhbc.ky.gov/Search/HBC_List_Licensees.aspx",
    "licenseNote": "General contractors are licensed by city/county; state (DHBC) licenses electrical, plumbing and HVAC."
  },
  {
    "code": "LA",
    "name": "Louisiana",
    "bids": "https://wwwcfprd.doa.louisiana.gov/osp/lapac/pubmain.cfm",
    "bidsLabel": "LaPAC (Louisiana Procurement and Contract Network)",
    "license": "https://lslbc.louisiana.gov/contractor-search/"
  },
  {
    "code": "ME",
    "name": "Maine",
    "bids": "https://www.maine.gov/dafs/bbm/procurementservices/vendors/rfps",
    "bidsLabel": "Division of Procurement Services RFPs",
    "license": "https://www.pfr.maine.gov/ALMSOnline/ALMSQuery/Welcome.aspx",
    "licenseNote": "General contractors are licensed by city/county; state licenses electricians, plumbers and other trades (OPOR)."
  },
  {
    "code": "MD",
    "name": "Maryland",
    "bids": "https://emma.maryland.gov/",
    "bidsLabel": "eMaryland Marketplace Advantage (eMMA)",
    "license": "https://labor.maryland.gov/license/mhic/",
    "licenseNote": "State licenses home improvement contractors (MHIC); commercial general contractors are not licensed statewide."
  },
  {
    "code": "MA",
    "name": "Massachusetts",
    "bids": "https://www.commbuys.com/bso/",
    "bidsLabel": "COMMBUYS",
    "bids2": "https://www.mass.gov/how-to/bid-on-dcamm-construction-projects",
    "bids2Label": "DCAMM Construction Bidding",
    "license": "https://www.mass.gov/how-to/check-a-construction-supervisor-license",
    "licenseNote": "State licenses Construction Supervisors (CSL) and registers Home Improvement Contractors; there is no general contractor license."
  },
  {
    "code": "MI",
    "name": "Michigan",
    "bids": "https://www.michigan.gov/sigmavss",
    "bidsLabel": "SIGMA Vendor Self Service",
    "bids2": "https://www.michigan.gov/dtmb/procurement/design-and-construction/pro-and-construction-contractors/electronic-bidding-instructions",
    "bids2Label": "DTMB Design & Construction Bidding",
    "license": "https://aca-prod.accela.com/MILARA/GeneralProperty/PropertyLookUp.aspx?isLicensee=Y",
    "licenseNote": "State licenses residential builders and maintenance & alteration contractors; commercial general contractors are not licensed statewide."
  },
  {
    "code": "MN",
    "name": "Minnesota",
    "bids": "https://mn.gov/admin/osp/vendors/solicitations-and-contract-opportunities",
    "bidsLabel": "Office of State Procurement Solicitations (SWIFT Supplier Portal)",
    "license": "https://secure.doli.state.mn.us/lookup/licensing.aspx",
    "licenseNote": "State licenses residential building contractors, remodelers and roofers; commercial general contractors are not licensed statewide."
  },
  {
    "code": "MS",
    "name": "Mississippi",
    "bids": "https://www.ms.gov/dfa/contract_bid_search/",
    "bidsLabel": "MS Procurement Search",
    "bids2": "https://www.dfa.ms.gov/construction-solicitations-and-bid-tabs",
    "bids2Label": "DFA Bureau of Building Construction Solicitations",
    "license": "https://search.msboc.us/ConsolidatedSearch.cfm"
  },
  {
    "code": "MO",
    "name": "Missouri",
    "bids": "https://missouribuys.mo.gov/bidboard",
    "bidsLabel": "MissouriBUYS Bid Board",
    "license": "https://pr.mo.gov/",
    "licenseNote": "General contractors are licensed by city/county; state licenses electrical contractors (Division of Professional Registration)."
  },
  {
    "code": "MT",
    "name": "Montana",
    "bids": "https://bids.mt.gov/",
    "bidsLabel": "eMACS Public Bid Site",
    "license": "https://erdcontractors.mt.gov/ICCROnlineSearch/registrationlookup.jsp",
    "licenseNote": "Construction contractor registration moved to a Construction Contractor License program in January 2026; lookup shows currently active contractors."
  },
  {
    "code": "NE",
    "name": "Nebraska",
    "bids": "https://das.nebraska.gov/materiel/bid-opportunities.html",
    "bidsLabel": "State Purchasing Bureau Bid Opportunities",
    "license": "https://dol.nebraska.gov/conreg/Search",
    "licenseNote": "No state general contractor license; contractors must register with the Dept. of Labor (registration, not competency)."
  },
  {
    "code": "NV",
    "name": "Nevada",
    "bids": "https://nevadaepro.com/",
    "bidsLabel": "NevadaEPro",
    "bids2": "https://publicworks.nv.gov/Bids/Bids",
    "bids2Label": "State Public Works Division Bids",
    "license": "https://www.google.com/search?q=Nevada%20contractor%20license%20lookup%20site%3A.gov",
    "licenseSearch": true
  },
  {
    "code": "NH",
    "name": "New Hampshire",
    "bids": "https://www.google.com/search?q=New%20Hampshire%20state%20procurement%20bid%20opportunities%20site%3A.gov",
    "bidsLabel": "Search New Hampshire state bid opportunities",
    "bidsSearch": true,
    "license": "https://www.oplc.nh.gov/license-lookup",
    "licenseNote": "General contractors are licensed by city/county; state (OPLC) licenses electricians and plumbers."
  },
  {
    "code": "NJ",
    "name": "New Jersey",
    "bids": "https://www.njstart.gov/",
    "bidsLabel": "NJSTART",
    "bids2": "https://www.nj.gov/treasury/dpmc/project_construction_advertisements.shtml",
    "bids2Label": "DPMC Construction Project Advertisements",
    "license": "https://www.google.com/search?q=New%20Jersey%20contractor%20license%20lookup%20site%3A.gov",
    "licenseSearch": true,
    "licenseNote": "State registers home improvement contractors (Division of Consumer Affairs); commercial general contractors are not licensed statewide."
  },
  {
    "code": "NM",
    "name": "New Mexico",
    "bids": "https://www.generalservices.state.nm.us/state-purchasing/",
    "bidsLabel": "State Purchasing Division (Active Procurements)",
    "license": "https://public.psiexams.com/search.jsp"
  },
  {
    "code": "NY",
    "name": "New York",
    "bids": "https://www.nyscr.ny.gov/",
    "bidsLabel": "New York State Contract Reporter",
    "license": "https://dol.ny.gov/public-work-contractor-and-subcontractor-registry-dashboard",
    "licenseNote": "No statewide general contractor license (licensed locally, e.g., NYC); state DOL registers public work contractors."
  },
  {
    "code": "NC",
    "name": "North Carolina",
    "bids": "https://evp.nc.gov/",
    "bidsLabel": "North Carolina electronic Vendor Portal (eVP)",
    "license": "https://portal.nclbgc.org/Public/Search"
  },
  {
    "code": "ND",
    "name": "North Dakota",
    "bids": "https://www.omb.nd.gov/doing-business-state/procurement/bidding-opportunities",
    "bidsLabel": "NDBuys / State Procurement Office Bidding Opportunities",
    "license": "https://www.google.com/search?q=North%20Dakota%20contractor%20license%20lookup%20site%3A.gov",
    "licenseSearch": true
  },
  {
    "code": "OH",
    "name": "Ohio",
    "bids": "https://ohiobuys.ohio.gov/",
    "bidsLabel": "OhioBuys",
    "bids2": "https://ofcc.ohio.gov/",
    "bids2Label": "Ohio Facilities Construction Commission Opportunities",
    "license": "https://elicense.ohio.gov/oh_verifylicense",
    "licenseNote": "General contractors are licensed by city/county; state (OCILB) licenses electrical, plumbing, HVAC and other trades."
  },
  {
    "code": "OK",
    "name": "Oklahoma",
    "bids": "https://oklahoma.gov/central-purchasing.html",
    "bidsLabel": "OMES Central Purchasing (Oklahoma Supplier Portal)",
    "license": "https://verifyroofing.cib.ok.gov/",
    "licenseNote": "No state general contractor license; Construction Industries Board licenses electrical, plumbing and mechanical trades and registers roofers."
  },
  {
    "code": "OR",
    "name": "Oregon",
    "bids": "https://oregonbuys.gov/bso/",
    "bidsLabel": "OregonBuys",
    "license": "https://search.ccb.state.or.us/search/"
  },
  {
    "code": "PA",
    "name": "Pennsylvania",
    "bids": "https://www.emarketplace.state.pa.us/Search.aspx",
    "bidsLabel": "PA eMarketplace",
    "bids2": "https://www.pa.gov/agencies/dgs/submit-proposals-and-bids-for-commonwealth-projects",
    "bids2Label": "DGS Design & Construction Bidding",
    "license": "https://hicsearch.attorneygeneral.gov/",
    "licenseNote": "No statewide general contractor license; Attorney General registers home improvement contractors."
  },
  {
    "code": "RI",
    "name": "Rhode Island",
    "bids": "https://ridop.ri.gov/vendor-resources/all-solicitations",
    "bidsLabel": "Ocean State Procures (OSP) Bid Board",
    "license": "https://elicensing.ri.gov/Lookup/LicenseLookup.aspx",
    "licenseNote": "Contractors' Registration and Licensing Board registers contractors; trades are licensed by the Dept. of Labor and Training."
  },
  {
    "code": "SC",
    "name": "South Carolina",
    "bids": "https://scbo.sc.gov/online-edition",
    "bidsLabel": "South Carolina Business Opportunities (SCBO)",
    "license": "https://www.google.com/search?q=South%20Carolina%20contractor%20license%20lookup%20site%3A.gov",
    "licenseSearch": true
  },
  {
    "code": "SD",
    "name": "South Dakota",
    "bids": "https://boa.sd.gov/central-services/procurement-management/procurement-management-vendorInfo.aspx",
    "bidsLabel": "Office of Procurement Management (ESM vendor portal)",
    "license": "https://dlr.sd.gov/plumbing/consumer_info.aspx",
    "licenseNote": "No statewide general contractor license; state licenses electricians (Electrical Commission, verify by phone/form) and plumbers (Plumbing Commission lists)."
  },
  {
    "code": "TN",
    "name": "Tennessee",
    "bids": "https://www.tn.gov/generalservices/procurement/central-procurement-office--cpo-/supplier-information.html",
    "bidsLabel": "Central Procurement Office Supplier Information (ITB/RFP Opportunities)",
    "license": "https://verify.tn.gov/"
  },
  {
    "code": "TX",
    "name": "Texas",
    "bids": "https://www.txsmartbuy.gov/esbd",
    "bidsLabel": "Electronic State Business Daily (ESBD)",
    "bids2": "https://www.txdot.gov/business/road-bridge-maintenance.html",
    "bids2Label": "TxDOT Road, Bridge & Maintenance Contract Letting",
    "license": "https://www.tdlr.texas.gov/LicenseSearch/",
    "licenseNote": "No state general contractor license; TDLR licenses electricians and A/C contractors, and plumbers are licensed by the State Board of Plumbing Examiners."
  },
  {
    "code": "UT",
    "name": "Utah",
    "bids": "https://utah.bonfirehub.com/",
    "bidsLabel": "Utah Public Procurement Place (U3P)",
    "license": "https://www.google.com/search?q=Utah%20contractor%20license%20lookup%20site%3A.gov",
    "licenseSearch": true
  },
  {
    "code": "VT",
    "name": "Vermont",
    "bids": "https://www.google.com/search?q=Vermont%20state%20procurement%20bid%20opportunities%20site%3A.gov",
    "bidsLabel": "Search Vermont state bid opportunities",
    "bidsSearch": true,
    "license": "https://sos.vermont.gov/opr/find-a-professional/",
    "licenseNote": "No general contractor license; residential contractors on jobs of $10,000 or more must register with OPR."
  },
  {
    "code": "VA",
    "name": "Virginia",
    "bids": "https://mvendor.cgieva.com/Vendor/public/AllOpportunities.jsp",
    "bidsLabel": "eVA Virginia Business Opportunities (VBO)",
    "license": "https://dporweb.dpor.virginia.gov/LicenseLookup/"
  },
  {
    "code": "WA",
    "name": "Washington",
    "bids": "https://pr-webs-vendor.des.wa.gov/",
    "bidsLabel": "Washington's Electronic Business Solution (WEBS)",
    "license": "https://secure.lni.wa.gov/verify/"
  },
  {
    "code": "WV",
    "name": "West Virginia",
    "bids": "https://wvoasis.gov/vss/",
    "bidsLabel": "wvOASIS Vendor Self-Service (Purchasing Bulletin)",
    "license": "https://labor.wv.gov/Licensing/Contractor_License"
  },
  {
    "code": "WI",
    "name": "Wisconsin",
    "bids": "https://doa.wi.gov/Pages/DoingBusiness/VendorNet.aspx",
    "bidsLabel": "VendorNet",
    "bids2": "https://doa.wi.gov/Pages/DoingBusiness/DFDProjects.aspx",
    "bids2Label": "DFD Projects Out for Bid",
    "license": "https://licensesearch.wi.gov/",
    "licenseNote": "No general contractor license; state (DSPS) certifies dwelling contractors and licenses trades."
  },
  {
    "code": "WY",
    "name": "Wyoming",
    "bids": "https://ai.wyo.gov/divisions/general-services/purchasing/non-construction-bids",
    "bidsLabel": "A&I Purchasing Bids (Public Purchase)",
    "bids2": "https://stateconstruction.wyo.gov/procurement/bid-listings",
    "bids2Label": "State Construction Department Bid Listings",
    "license": "https://wsfm.wyo.gov/electrical-safety/licensing",
    "licenseNote": "General contractors are licensed by city/county; state licenses only electricians and electrical contractors."
  }
];

export const boardFor = (code: string | null | undefined) => STATE_BOARDS.find((s) => s.code === code?.toUpperCase());
