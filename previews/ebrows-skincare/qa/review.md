# Finish review

Independent reviewer: three findings, addressed in one fix batch.

1. Water overlay had hard rectangular edges. Added a radial alpha mask so the top/right edges dissolve into the preserved photograph.
2. Required-field errors always focused the treatment selector. Now focus the first missing field (or invalid date/email), with `aria-invalid` and an associated translated alert.
3. Artist biography invited calling but only linked Instagram. Restored the direct studio telephone link next to Instagram.

Hallmark mechanical fixes: tokenized duplicate spacing; strengthened per-band keyboard focus contrast; reduced primary control height to 52px; balanced headings; stacked narrow-screen hero footer to avoid wrapped controls. The full postal address intentionally wraps at narrow widths (49b waiver). Filter state is a selection control rather than a second call-to-action. Hover motion is limited to the treatment arrow; portraits remain still after their entrance. Existing hero content and typography remain the user's brand direction.

No missing client-photo placeholders were filled with fabricated results. Supplied illustrative photography is still labelled as such. Real client-result imagery remains the most useful future material.

Final verification: production build passes; 48 route/language/viewport combinations pass without horizontal overflow or browser errors. Targeted required-field focus checks pass for treatment, date, name and phone. Hallmark final static check: 0 FAIL, 0 WARN; two documented Finish answers. Prior browser check: 0 FAIL, postal-address wrap waived.
