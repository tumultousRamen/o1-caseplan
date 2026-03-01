export const USCIS_ADJUDICATION_STANDARD = `TWO-STEP USCIS ADJUDICATION (Policy Manual Vol. 2, Part M, Ch. 4):

Step 1 — Evidentiary Threshold: Petitioner must submit either (a) evidence of a one-time internationally recognized award (Nobel, Turing, etc.), OR (b) evidence satisfying at least 3 of the 8 criteria at 8 CFR 214.2(o)(3)(iii)(A)-(H).

Step 2 — Final Merits / Totality Analysis: Even if 3+ criteria are satisfied, USCIS evaluates ALL evidence together to determine whether the beneficiary demonstrates "sustained national or international acclaim" and is "among the small percentage at the very top of the field." Satisfying 3 criteria is necessary but not sufficient.

Comparable Evidence: If a criterion does not "readily apply" to the beneficiary's occupation, the petitioner may submit comparable evidence. The petitioner must explicitly explain why the standard criterion is inapplicable AND show that the comparable evidence demonstrates equivalent significance.`

export const ROLE_PROFILES: Record<string, { naturalFit: string[]; potential: string[]; unlikely: string[]; notes: string }> = {
  'Startup Founder (VC-backed)': {
    naturalFit: ['Critical Role', 'High Remuneration', 'Original Contributions', 'Membership'],
    potential: ['Extraordinary Achievement', 'Published Material'],
    unlikely: ['Scholarly Articles', 'Judging'],
    notes: "Critical Role is strong for founders — the role is presumed critical; the real challenge is proving the startup's \"distinguished reputation\" through VC funding, competitive accelerator selection (YC, Techstars counts), and media coverage. High Remuneration can be demonstrated via vested equity + valuation evidence. Jan 2025 USCIS clarification confirmed self-sponsorship is valid if meaningful authority rests with a board or independent director."
  },
  'Senior IC / Staff Engineer (Big Tech)': {
    naturalFit: ['High Remuneration', 'Original Contributions', 'Published Material', 'Scholarly Articles'],
    potential: ['Critical Role', 'Judging', 'Extraordinary Achievement'],
    unlikely: ['Membership'],
    notes: 'High Remuneration is often the easiest win — BLS OES data + levels.fyi can demonstrate top-10% placement. Critical Role requires showing the specific role (not just employment at a prestigious company) was truly critical to a flagship product. Membership is unlikely unless Fellow-level (IEEE Fellow, ACM Fellow require peer nomination — general membership does not qualify).'
  },
  'Researcher / Academic': {
    naturalFit: ['Scholarly Articles', 'Judging', 'Original Contributions', 'Extraordinary Achievement'],
    potential: ['Membership', 'Published Material'],
    unlikely: ['High Remuneration', 'Critical Role'],
    notes: 'Scholarly Articles is the backbone — venue prestige (NeurIPS, ICML, Nature, Science) and citation counts are probative. Judging via peer review (Nature, IEEE, ACM, NSF grant panels) is common and well-documented. Industry tech conference presentations may substitute for Scholarly Articles as comparable evidence if peer-reviewed publication is not customary in the specific subfield.'
  },
  'Business Leader / Executive': {
    naturalFit: ['Critical Role', 'High Remuneration', 'Published Material'],
    potential: ['Original Contributions', 'Extraordinary Achievement', 'Membership'],
    unlikely: ['Scholarly Articles', 'Judging'],
    notes: 'Critical Role requires two separate showings: (1) the role was truly critical — not just a senior title, (2) the organization has a distinguished reputation. High Remuneration is straightforward if total comp is top 10-15% nationally (BLS OES data + industry surveys). Published Material in business press (WSJ, FT, Forbes, Bloomberg) about their leadership work counts strongly.'
  }
}

export const USCIS_O1_OVERVIEW = `O-1A VISA — EXTRAORDINARY ABILITY IN SCIENCES, EDUCATION, BUSINESS, OR ATHLETICS
(USCIS Policy Manual, Vol. 2, Part M; 8 CFR 214.2(o))

Requires demonstrating sustained national or international acclaim and that the beneficiary is among the small percentage at the very top of their field.

TWO-STEP EVIDENTIARY STANDARD:
Step 1: Major internationally recognized award OR evidence satisfying 3+ of 8 criteria.
Step 2: Totality analysis — does ALL evidence establish sustained national/international acclaim? Meeting 3 criteria is necessary but not sufficient.

THE 8 CRITERIA (8 CFR 214.2(o)(3)(iii)):
A. Extraordinary Achievement — nationally/internationally recognized awards for excellence
B. Membership — associations requiring outstanding achievement judged by recognized experts
C. Published Material — substantive coverage in professional publications or major media
D. Judging — actual participation as judge of others' work in same or allied field
E. Original Contributions — original scientific/scholarly/business contributions of major significance
F. Scholarly Articles — authorship in peer-reviewed professional journals or major media
G. Critical Role — critical or essential role at an organization with distinguished reputation
H. High Remuneration — salary/compensation significantly above field peers nationally`

export const USCIS_CRITERIA_POLICY: Record<string, string> = {
  'Extraordinary Achievement': `
CRITERION: Awards or Prizes for Excellence
Regulatory cite: 8 CFR 214.2(o)(3)(iii)(A)

USCIS ADJUDICATION FACTORS:
- Level of recognition: national or international vs. local/regional
- Selectivity: number of recipients and eligibility limitations
- Whether award is specifically for excellence in the field (not participation, tenure, or unrelated field)
- Prestige and reputation of the awarding body

STRONG EVIDENCE:
- Major field-wide prizes: Turing Award, Nobel Prize, Fields Medal, Breakthrough Prize
- Nationally recognized industry awards with selective peer evaluation
- Best Paper awards at nationally/internationally recognized conferences (NeurIPS, ICML, CVPR, SOSP)
- Doctoral dissertation awards from nationally recognized competitions
- Competitive accelerator selection — YC, Techstars are recognized by USCIS as qualifying evidence of achievement
- Award certificate + press coverage of the award + statement explaining number of candidates and selection process

WEAK EVIDENCE (likely insufficient alone):
- Employer-sponsored recognition ("Employee of the Month," company excellence awards)
- Local, regional, or school-level awards
- Awards in unrelated fields
- Participation certificates or hackathon wins without documented selectivity

COMPARABLE EVIDENCE NOTE:
If the beneficiary's subfield has no tradition of formal award competitions, competitive government grant awards (NSF CAREER, NIH R01, DARPA funding) or highly selective fellowship acceptance may serve as comparable evidence — petitioner must explicitly explain why standard awards criterion does not readily apply to this occupation.
`,

  Membership: `
CRITERION: Association Membership Requiring Outstanding Achievement
Regulatory cite: 8 CFR 214.2(o)(3)(iii)(B)

USCIS ADJUDICATION FACTORS:
- Whether admission requires peer evaluation by recognized national/international experts (not self-nomination or fee payment)
- Whether membership criteria explicitly require "outstanding achievement" (not just experience or education level)
- Selectivity and reputation of the association

STRONG EVIDENCE:
- IEEE Fellow (nomination + review by IEEE Fellows Committee — explicitly requires extraordinary accomplishments)
- ACM Fellow (peer nomination + review by ACM Fellows Committee)
- AAAI Fellow (for AI/ML researchers; peer nomination required)
- National Academy of Sciences (NAS) or National Academy of Engineering (NAE) member
- American Academy of Arts and Sciences member
- Invitation-only professional societies with documented peer-evaluation criteria
- Membership offer letter + association's official membership criteria + evidence of nominating experts' credentials

WEAK EVIDENCE (likely insufficient):
- Open-membership organizations (IEEE general member, ACM general member — NOT Fellow-level)
- Fee-based industry association membership
- Mandatory union membership required for employment
- Alumni associations
- Platform-based "memberships" (LinkedIn Premium, etc.)
- Membership based solely on education credentials or years of experience without an outstanding achievement requirement

COMPARABLE EVIDENCE NOTE:
Rarely applicable — most fields have peer-evaluated professional societies. If the specific subfield genuinely lacks such organizations, the petitioner must document why and show equivalent expert recognition through another verifiable form.
`,

  'Published Material': `
CRITERION: Published Material About the Beneficiary
Regulatory cite: 8 CFR 214.2(o)(3)(iii)(C)

USCIS ADJUDICATION FACTORS:
- Publication must be substantively ABOUT the beneficiary or their work — not merely quoting them
- Publication is in a "professional or major trade publication" or "major media" — audience size and editorial selectivity matter
- Content must relate to the beneficiary's field of extraordinary ability
- Beneficiary need not be sole subject but coverage must be substantive
- Multiple articles carry more weight than a single piece

STRONG EVIDENCE:
- National/international newspapers: NYT, Wall Street Journal, Financial Times, Washington Post
- Major tech and science media: TechCrunch, Wired, IEEE Spectrum, Nature News, MIT Technology Review, Science
- Major industry trade publications with large, documented readership
- Profile articles, feature stories, or substantive coverage of the beneficiary's specific work and its significance
- Copies of publication + circulation data or readership statistics + English translation if needed

WEAK EVIDENCE (likely insufficient):
- Company press releases authored or approved by the petitioner
- Personal blog posts, LinkedIn articles, or self-published content
- Brief passing citations or name drops (must be substantive)
- Small industry newsletters or regional publications with undocumented limited audience
- Internal company publications
- Paid advertorials or sponsored content

COMPARABLE EVIDENCE NOTE:
If the beneficiary's work is primarily technical and not typically covered in popular media, coverage in specialized peer-reviewed publication news sections or widely-read technical newsletters (with documented audience data) may qualify — petitioner must document audience scope and editorial selectivity.
`,

  Judging: `
CRITERION: Judging the Work of Others
Regulatory cite: 8 CFR 214.2(o)(3)(iii)(D)

USCIS ADJUDICATION FACTORS:
- ACTUAL documented participation — not just an invitation (invitations without documented reviews are insufficient)
- Judging must be in the same or an allied field of specialization
- Quality and prestige of the venue being judged
- Whether the role involves substantive expert evaluation, not ceremonial or administrative duties

STRONG EVIDENCE:
- Peer reviewer for top journals: Nature, Science, IEEE Transactions, ACM journals, NEJM
- Peer reviewer for top conferences: NeurIPS, ICML, CVPR, ICLR, SOSP, OSDI, SIGCOMM
- Grant review panel member: NSF panels, NIH study sections, DARPA evaluators
- PhD dissertation external committee member
- Conference program committee member with documented review duties
- Invitation letters + confirmation of completed reviews + evidence of venue prestige + sample review notes (redacted) if available

WEAK EVIDENCE (likely insufficient):
- Invitation to review without documented actual participation
- Informal code reviews or engineering design reviews within a company
- Hiring interviews or candidate technical evaluations
- Internal company performance reviews or promotion committees
- Judging competitions in fields unrelated to the petition field
- Judging panels at local or regional events with no national recognition

COMPARABLE EVIDENCE NOTE:
If formal peer review is not customary in the specific subfield, documented participation on government advisory panels, industry standards committees (W3C, IETF, IEEE working groups), or competitive grant selection panels in the field may qualify as comparable evidence.
`,

  'Original Contributions': `
CRITERION: Original Contributions of Major Significance
Regulatory cite: 8 CFR 214.2(o)(3)(iii)(E)

USCIS ADJUDICATION FACTORS (TWO separate showings required):
1. ORIGINALITY — the contribution must be the beneficiary's own, not a minor variation
2. MAJOR SIGNIFICANCE to the field — must demonstrate field-wide impact, not just novelty
Expert letters from independent field leaders explaining specific significance are highly probative.
USCIS looks beyond the contribution itself to its adoption, citation, and influence.

STRONG EVIDENCE:
- Highly-cited research papers (citation count probative; compare to field average)
- Patents with documented licensing, commercial adoption, or industry deployment — not paper patents
- Open-source projects with major adoption: 10,000+ GitHub stars, adoption by Fortune 500 or in major platforms
- Contributions to widely-adopted technical standards (W3C, IETF, IEEE, ISO specifications)
- Algorithms or methods demonstrably adopted across the industry (documented in third-party papers, products, or systems)
- Independent expert letters from recognized field leaders explaining what specifically makes the contribution significant and how it influenced others' work — not generic praise

WEAK EVIDENCE (likely insufficient):
- Patents with no licensing, deployment, or adoption evidence
- Minor bug fixes or incremental contributions to large open-source projects without leadership role
- Unpublished internal company projects with no external validation
- Open-source projects with very few users and no documented adoption
- Novelty claims without demonstrated field-wide impact or adoption

COMPARABLE EVIDENCE NOTE:
For practitioners in applied business fields where "scholarly" contributions are uncommon, documented business innovations with measurable industry-wide adoption (e.g., a new business model replicated across the sector, a process innovation deployed at major organizations) may qualify — the significance showing remains required regardless.
`,

  'Scholarly Articles': `
CRITERION: Scholarly Articles in Professional Journals
Regulatory cite: 8 CFR 214.2(o)(3)(iii)(F)

USCIS ADJUDICATION FACTORS:
- Must be peer-reviewed or published in recognized professional journals or major media
- Beneficiary need not be first or sole author — co-authorship qualifies
- Venue prestige is probative: top-tier journals and top-ranked conferences carry more weight
- Citation count is probative of impact but is NOT required (USCIS Policy Manual explicitly states this)
- Multiple publications generally stronger than a single article

STRONG EVIDENCE:
- Top-tier AI/ML venues: NeurIPS, ICML, ICLR, CVPR, ECCV, ACL, EMNLP
- Top-tier systems/CS venues: SOSP, OSDI, SIGCOMM, USENIX Security, CCS, S&P
- Top-tier biology/medicine: Nature, Science, Cell, NEJM, The Lancet
- General: Nature family journals, Science family journals, PNAS
- Citation counts placing work above field average (Google Scholar, Semantic Scholar data)
- Copies of publications + citation data + evidence of peer-review process

WEAK EVIDENCE (likely insufficient):
- Blog posts, even highly technical or widely read ones
- ArXiv preprints without peer review and formal publication acceptance
- Technical reports or white papers without peer review
- Papers in predatory journals with no genuine peer review
- Workshop papers without documented peer-review process (weight depends on workshop selectivity)

COMPARABLE EVIDENCE NOTE:
If the beneficiary's occupation is primarily industry-focused and scholarly publication is not typical (e.g., certain engineering disciplines, some business fields), documented technical contributions in widely-cited standards documents (IETF RFCs, W3C specs, IEEE standards) or invited book chapters may substitute — petitioner must explicitly explain why peer-reviewed publication is not customary in that specific occupation.
`,

  'Critical Role': `
CRITERION: Critical or Essential Role at Distinguished Organization
Regulatory cite: 8 CFR 214.2(o)(3)(iii)(G)

TWO SEPARATE SHOWINGS REQUIRED:
(1) The ROLE was truly critical or essential (not merely employment at a distinguished org)
(2) The ORGANIZATION has a distinguished reputation

SHOWING 1 — CRITICAL ROLE:
- What specifically depended on this person's contributions?
- Would the core product/service/mission have materially suffered without them?
- Scope: team size, system scale, revenue or product impact attributable to the role
- Documentation: C-suite or board letters explaining specific criticality, org charts, metrics tied to the person's work — not generic praise

SHOWING 2 — DISTINGUISHED REPUTATION:
- Large companies: public profile, customer base scale, media coverage, revenue
- Startups: significant VC funding is a distinguished reputation indicator; competitive accelerator selection (YC, Techstars); government grants (SBIR, DARPA)
- Research organizations: federal research rankings, grant funding levels, publication record
- Non-profits: scale of impact, funding, national recognition

STRONG EVIDENCE:
- Founding engineer at VC-backed startup with documented funding rounds + evidence of specific technical decisions attributed to the person
- Technical lead for a flagship product at a recognized company, documented by org letters + product metrics
- Principal Investigator on NSF or DARPA grant (role is inherently critical; institution has distinguished reputation by definition of competitive federal funding)
- C-suite or VP-level executive at a company with documented distinguished reputation + board-level letter attesting to specific organizational dependence

WEAK EVIDENCE:
- Standard employment at a prestigious company without specific criticality showing (employed at Google ≠ critical role at Google)
- Senior title without documented duty significance
- Generic org letters praising the employee without explaining what would have been lost without them
- Role at an organization with no documented distinguished reputation

NOTE (Jan 2025 USCIS Clarification):
Self-sponsorship is valid for startup founders if meaningful authority over the employer-employee relationship rests with a board of directors or independent director — not solely with the beneficiary. This must be documented in the petition.
`,

  'High Remuneration': `
CRITERION: High Salary or Remuneration Relative to Field Peers
Regulatory cite: 8 CFR 214.2(o)(3)(iii)(H)

USCIS ADJUDICATION FACTORS:
- Compensation must be HIGH RELATIVE TO PEERS in the same field and geography — not just high in absolute terms
- Comparative data is required — USCIS explicitly requires field-peer comparison; high salary without comparatives is insufficient
- Total compensation counts: salary + bonus + vested equity with documented current market value
- For international workers: compare against wages in country of employment, NOT USD conversion of home-country wages
- Practitioners generally target top 10-15% nationally in the field; USCIS does not specify a fixed percentile but requires "significantly high"

STRONG EVIDENCE:
- Employment contract or offer letter showing specific compensation terms
  PLUS Bureau of Labor Statistics (BLS OES) data for the occupation and geography showing compensation significantly above median
  PLUS industry survey data: Radford/Mercer, levels.fyi (for tech), Robert Half guide, showing placement in top tier
- For startup founders: vested equity stake + company valuation evidence (409A report, funding round term sheet, cap table) demonstrating the equity's current market value
- Full W-2 or multi-year tax returns demonstrating sustained high compensation
- VC funding evidence may serve as credibility indicator for prospective salary claims in founder petitions

WEAK EVIDENCE:
- High absolute salary without any comparative data — comparatives are mandatory
- Compensation only slightly above median for the role
- Unvested equity or stock options without evidence of current market value (unvested equity cannot be "commanded")
- Comparison data that is outdated, geographically mismatched, or from overly broad occupational categories
- Self-reported or anecdotal compensation data without authoritative source

INTERNATIONAL WORKER NOTE:
USCIS evaluates compensation against wages paid in the country where services were performed — not a USD conversion of foreign wages compared to US benchmarks. Obtain local salary survey data for the relevant country and occupation.
`,
}

export const O1_CRITERIA_NAMES = Object.keys(USCIS_CRITERIA_POLICY)
