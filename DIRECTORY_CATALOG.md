# Public directory catalogue

The public catalogue and detail pages read [the public projection](lib/directories/public-data.json). It records fields supported by operator evidence. Unverified facts stay unknown. Local raster icons come from official websites or assets they link. The recorded source and referring page identify each verified icon. Unsupported assets use an initial.

The catalogue has server-side search, category, price and submission filters, rating or name sorting, and pagination. Public HTML and Markdown use the same records and filtering. The ten [public guides](lib/directories/public-guides.ts) summarize the evidenced operator workflow. CurlShip is the only live-tested SubmitFarm adapter. The [MCP registry](lib/directories/catalog.ts) remains independent of public discovery.

## Ratings and deployment

The server reads `DIRECTORY_RATING_SNAPSHOT` in the production environment when provisioned. Its JSON shape is `{"date":"YYYY-MM-DD","ratings":{"directory.example":[dr3,dr4]}}`. The date is the shared UTC retrieval date for both models. Use only official batch results for exact hostnames, including meaningful subdomains. Missing values are JSON null. Invalid or missing values render as Unknown and sort last.

Every rendered rating pair carries adjacent [Domain Rating by Ahrefs](https://ahrefs.com/) attribution. The app uses paginated human-readable views and per-directory details. Keep the private research CSV, rating snapshot, API keys and internal ranking out of Git. Review the license before transmitting the snapshot to a hosting service or providing downloads or bulk exports. [Ahrefs license](https://ahrefs.com/legal/domain-rating-license)

Publish app changes through the existing production branch. Verify the catalogue, a known detail page, search and filters, status badges, logos, ratings and linked attribution in the deployed site. Known legacy directory slugs remain valid.
