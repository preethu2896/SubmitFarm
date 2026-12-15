/** Approved campaign prices. Campaigns become purchasable only after release. */
export const directoryOffers = [
  {
    id: 'starter',
    name: 'Starter',
    count: 30,
    price: 29,
    features: [
      'Product-directory matching',
      'SubmitFarm MCP access',
      'Directory submission guides',
      'Campaign dashboard',
      'Backlink verification and reporting',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    count: 60,
    price: 49,
    features: ['All Starter capabilities', 'Broader eligible directory coverage'],
  },
  {
    id: 'complete',
    name: 'Complete',
    count: 100,
    price: 79,
    features: ['All Growth capabilities', 'Maximum eligible directory coverage within the package'],
  },
] as const;
