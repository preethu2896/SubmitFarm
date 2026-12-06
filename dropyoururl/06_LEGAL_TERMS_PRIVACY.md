# dropyoururl — Legal Terms, Privacy Policy & Moderation

> Historical competitor research - workflow alignment reviewed 4 December 2026. This file records earlier observations/claims about another service; prices, counts, technical details and results are not verified current facts. Recommendations here do not define SubmitFarm requirements. Use [our end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) instead. SubmitFarm plans first-free/$15 additional-product launches, assistant-executed automated directory campaigns at proposed $39/30, $69/60 and $99/100, and a later marketplace pilot. No manual directory service, paid organic ranking, gate bypass or automatic renewal. Preserve the research below as historical reference, not our implementation plan.

**Source:** https://dropyoururl.app/legal  
**Entity:** DropYourURL LLC  
**Jurisdiction:** Serbia (governed by the laws of Serbia)  
**Contact:** support@dropyoururl.app  

---

## 1. Terms of Service Summary

### Account Management
- Registration via third-party providers or email/password.
- Account deletion can be performed at any time from `/dashboard` (edit profile → delete account).
- When deleting an account, makers can choose whether their active boxes remain in the drop zone without an author name or are taken down completely.

### The Verification Badge
- Checked daily by automated crawler.
- Free boxes need the badge to show the ✓ verified tag.
- 7-day grace period if badge drops offline.
- Backlink to dropyoururl **may be `rel="nofollow"`**.

### Re-Drops
- Re-drops send an existing box back to the top of the pile.
- Can be purchased for $10 each or earned free with every 100 votes collected.
- Month and Year boosts include daily automatic re-drops.

### Intellectual Property & Licensing
- Makers retain 100% full copyright ownership over their brand name, description, and logo.
- Makers grant DropYourURL LLC a worldwide, royalty-free license to display, promote, and format their content on the site, in social media promo cards, and videos.

### Limitation of Liability
- Services provided on an "as-is" basis.
- Maximum liability is capped at the total amount paid by the customer in the prior 12 months.

---

## 2. Privacy Policy Summary

### Data Collection & Retention
| Data Point | Purpose | Retention |
| :--- | :--- | :--- |
| Email, display name, avatar | Account authentication & user profile | Kept until user deletes account |
| Password | Authentication (via Supabase) | Kept as one-way secure hash; never readable by dropyoururl |
| Product URL, title, logo | Displaying the box in the drop zone | Kept until product is deleted |
| Website markup (HTML/CSS) | Checking badge presence | Read transiently; **never stored** |
| Payment records | Order verification & legal accounting | Handled by Dodo Payments; retained for tax requirements |

### Third-Party Service Providers
1. **Supabase:** User authentication, encrypted credentials, and database hosting.
2. **Dodo Payments:** Merchant of record, payment gateway, and sales tax/VAT processing.
3. **Infrastructure:** Modern edge hosting with SSL/TLS encryption.
