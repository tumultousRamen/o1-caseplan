export const USCIS_O1_OVERVIEW = `
O-1A visa is for individuals with extraordinary ability in sciences, education, business, or athletics.
The applicant must demonstrate sustained national or international acclaim by meeting at least 3 of 8
criteria, OR evidence of a one-time achievement (e.g., Nobel Prize, Olympic medal).

The extraordinary ability must be in the applicant's field. USCIS uses a two-part test:
1. Has the petitioner submitted the required initial evidence?
2. Does the totality of the evidence establish that the beneficiary is among the small percentage at the top of their field?
`

export const USCIS_CRITERIA_POLICY: Record<string, string> = {
  'Extraordinary Achievement': `
CRITERION: Awards or Prizes (8 CFR 214.2(o)(3)(iii)(A))
Documentation of the alien's receipt of nationally or internationally recognized prizes or awards for excellence in the field of endeavor.

What qualifies:
- Nobel Prize, Turing Award, Fields Medal, major industry awards
- Must be nationally or internationally recognized, NOT local or regional awards
- Award must be for excellence in the specific field
- Document: award certificate, announcement, press coverage

What doesn't qualify:
- Local or company-level recognition
- "Employee of the Month" type awards
- Awards for unrelated fields
- Participation trophies or minor competitions
`,

  Membership: `
CRITERION: Association Membership (8 CFR 214.2(o)(3)(iii)(B))
Documentation of the alien's membership in associations in the field which require outstanding achievements of their members, as judged by recognized national or international experts.

What qualifies:
- IEEE Fellow, ACM Fellow, NAE member, NAS member
- Membership must require peer evaluation/judging by experts
- Criteria for membership must be based on outstanding achievement

What doesn't qualify:
- Open membership organizations (paying dues doesn't count)
- Professional certifications without peer review
- LinkedIn Premium, industry association memberships open to all
- Alumni associations
`,

  'Published Material': `
CRITERION: Published Material (8 CFR 214.2(o)(3)(iii)(C))
Published material about the alien in professional or major trade publications or other major media, relating to the alien's work in the field for which classification is sought.

What qualifies:
- Major tech media: TechCrunch, Wired, IEEE Spectrum, Nature, Science
- National/international newspapers: NYT, WSJ, FT
- Must be ABOUT the alien and their work (not just a quote)
- Multiple articles carry more weight

What doesn't qualify:
- Company press releases or blog posts
- Personal blog posts or self-published content
- Mentions in passing
- Small industry newsletters with limited readership
`,

  Judging: `
CRITERION: Judging (8 CFR 214.2(o)(3)(iii)(D))
Evidence of the alien's participation, either individually or on a panel, as a judge of the work of others in the same or an allied field of specialization for which classification is sought.

What qualifies:
- Peer review for academic journals (Nature, Science, IEEE, ACM)
- Grant review panels (NSF, NIH, DARPA)
- Hackathon/competition judging panels
- Conference program committee membership

What doesn't qualify:
- Informal code reviews
- Hiring interviews
- Internal company performance reviews
- Judging completely unrelated fields
`,

  'Original Contribution': `
CRITERION: Original Contributions (8 CFR 214.2(o)(3)(iii)(E))
Evidence of the alien's original scientific, scholarly, or business-related contributions of major significance in the field.

What qualifies:
- Patents with demonstrated real-world impact
- Open-source projects with significant adoption (10k+ stars, major company adoption)
- Research papers with high citation counts
- Technical standards contributions (W3C, IETF, IEEE)
- Algorithms or techniques widely adopted in the industry

Critical: Must show IMPACT and SIGNIFICANCE, not just novelty. Citations, adoption, licensing, industry references all help.

What doesn't qualify:
- Unpublished internal company projects
- Minor contributions to large open-source projects
- Patents with no evidence of use/licensing
`,

  'Scholarly Articles': `
CRITERION: Scholarly Articles (8 CFR 214.2(o)(3)(iii)(F))
Evidence of the alien's authorship of scholarly articles in the field, in professional journals, or other major media.

What qualifies:
- Published papers in peer-reviewed journals (top venues preferred)
- Conference papers at prestigious venues (NeurIPS, ICML, CVPR, SOSP, OSDI, etc.)
- Must be peer-reviewed publications
- Citation count demonstrates impact

What doesn't qualify:
- Blog posts, even on well-known sites
- ArXiv preprints without peer review
- Technical reports
- Non-peer-reviewed content
`,

  'Critical Role': `
CRITERION: Critical or Essential Role (8 CFR 214.2(o)(3)(iii)(G))
Evidence that the alien has performed in a critical or essential role for organizations or establishments that have a distinguished reputation.

What qualifies:
- Early employee or founding engineer at well-known company
- Technical lead for a flagship product
- Key contributor to technology used by millions
- Role must be truly critical (not just any role at a prestigious org)

Distinguishing "critical" from just "employed at":
- Scope of responsibility
- What would have happened without this person
- Recognition within the company/industry
- Impact on company's core products/services

Strong evidence:
- Organization letters explaining the role's criticality
- Evidence of product/team growth under their leadership
- External recognition of their contributions
`,

  'High Remuneration': `
CRITERION: High Remuneration (8 CFR 214.2(o)(3)(iii)(H))
Evidence that the alien has commanded and/or will command a high salary or other remuneration for services, evidenced by contracts or other reliable evidence, in relation to others in the field.

What qualifies:
- Total compensation significantly above median for the role/field
- Typically top 10-15% of earners in the field nationally
- Includes salary, bonus, equity (if vested/real)
- Comparison to Bureau of Labor Statistics data or salary surveys

Evidence needed:
- Employment contract showing compensation
- Pay stubs showing actual compensation
- BLS or industry salary data for comparison
- Offer letters for future employment

What doesn't qualify:
- High salary but no comparative data
- Compensation only slightly above average
- Unvested equity without evidence of current market value
`,
}

export const O1_CRITERIA_NAMES = Object.keys(USCIS_CRITERIA_POLICY)
