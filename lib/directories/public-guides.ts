interface PublicGuide {
  version: string;
  steps: readonly string[];
}

const guides: Record<string, PublicGuide> = {
  curlship: {
    version: '1.0.0',
    steps: [
      'Search the public catalogue by product name and root domain. Check previous submissions before preparing a new request.',
      'Prepare the canonical HTTPS URL and an owner-approved email. The Free API accepts those two fields and derives its own product information.',
      'After approval, the SubmitFarm MCP can send the Free request. Keep the API acknowledgement and listing ID. Reconcile an unclear response before trying again.',
      'Open the public listing signed out and check the destination and link attributes. The reciprocal badge is optional.',
    ],
  },
  'startupbase-io': {
    version: '1.0.0',
    steps: [
      'Search the catalogue and check My products. Use the relaunch route for an eligible update.',
      'Prepare the URL, name (40 characters), tagline (80), description (1,250), topics, logo and at least one screenshot.',
      'Review the prefilled product. The operator’s private owner-authorized MCP can send it for review. The owner selects Free after approval.',
      'Record the queue and verify the public listing when it launches. Badge verification is optional for the standard Free queue.',
    ],
  },
  'peerpush-com': {
    version: '1.0.0',
    steps: [
      'Search by hostname and check the owner account for earlier records.',
      'The owner enters the canonical URL, corrects the prefilled product facts and checks the current requirements.',
      'Choose the Free queue and record the acknowledgement or queue position. Verify the public page after release.',
    ],
  },
  'buildvoyage-com': {
    version: '1.0.0',
    steps: [
      'Search by name and website. Only a maker or teammate may submit.',
      'The maker completes the Free form with product name, tagline, website, email and category. Add truthful stack details where appropriate.',
      'For the guest route, confirm by email within 48 hours. Keep the private edit link secure and verify the final public listing.',
    ],
  },
  'nicklaunches-com': {
    version: '1.0.0',
    steps: [
      'Check the existing catalogue and owner account. A documented draft request requires the URL and an owner-authorized connection.',
      'Review the draft, use up to three categories and five screenshots, then let the owner select Free and handle any badge requirement.',
      'Record the review acknowledgement and assigned week. Check the public product page after release.',
    ],
  },
  'awesome-tools': {
    version: '1.0.0',
    steps: [
      'Search the public catalogue for an existing product. Check the verified reciprocal-link conditions before selecting Free.',
      'Verify the current form or documented operator API/MCP fields. The owner decides whether to add any required link to the product website.',
      'Record the pending or accepted status and keep management tokens private. Confirm the public listing separately.',
    ],
  },
  'tools-rodeo': {
    version: '1.0.0',
    steps: [
      'Search the catalogue and owner account for existing records.',
      'The owner signs in with Google, reviews the form requirements and submits the Free listing.',
      'Record any review acknowledgement. Verify the public page and link attributes after publication. Badge use is optional.',
    ],
  },
  'product-hunt': {
    version: '1.0.0',
    steps: [
      'Search for existing products by URL and name. For a major eligible update, follow Product Hunt’s relaunch process.',
      'The owner uses a personal account and prepares a name (40 characters), tagline (60), description (500), logo, gallery image and up to three tags.',
      'Preview and publish or schedule. Keep the launch URL and verify the public page. Homepage featuring is a separate outcome.',
    ],
  },
  saashub: {
    version: '1.0.0',
    steps: [
      'Check for an existing listing and use a released, English-language product on its own domain.',
      'The owner submits directly by providing the official website. Prepare accurate product facts and genuine alternatives.',
      'Record review and optional domain-email verification separately. Check the live listing after approval.',
    ],
  },
  'tools-launchllama-co': {
    version: '1.0.0',
    steps: [
      'Search the catalogue and founder records. The operator can prepare a draft using the URL and founder email.',
      'Review the draft and any opt-ins before authorizing it. For the standard Free path, the owner handles the badge and documented community requirements.',
      'Record draft and submission acknowledgements separately. Open the public page after approval to verify the listing and link.',
    ],
  },
};

export function getPublicGuide(id: string): PublicGuide | undefined {
  return Object.hasOwn(guides, id) ? guides[id] : undefined;
}
