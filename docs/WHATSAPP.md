# WhatsApp expense entry

The consumer app uses Meta WhatsApp Cloud API directly. It accepts structured purchase messages. It cannot fetch bank records, process payment instructions, expose balances, or sign anyone in. The older WhatsApp service is separate and is not a production dependency.

## Deployment

Apply the additive Prisma migration `20261216000000_whatsapp_link` before enabling the channel. Deploy with the switch off first. Set the following only in the server environment.

| Name | Value |
| --- | --- |
| WHATSAPP_ENABLED | Unset or false for callback verification only, webhook-test for signed delivery checks, pilot for one account, true for all eligible accounts |
| WHATSAPP_PILOT_USER_ID | In pilot mode, the designated JOSEPH user's UUID. A missing or invalid ID disables processing. |
| META_WABA_ID | WhatsApp Business Account ID |
| META_PHONE_NUMBER_ID | Business phone number ID, distinct from the displayed number |
| META_WHATSAPP_NUMBER | Same business number, international digits only, for the link in Track |
| META_GRAPH_VERSION | Supported Graph API version selected in the Meta app, in vNN.0 form |
| META_APP_SECRET | Meta app secret used to authenticate webhook bytes |
| META_ACCESS_TOKEN | Restricted WhatsApp messaging token for the business number |
| META_VERIFY_TOKEN | Independent random webhook verification value |
| WHATSAPP_LINK_KEY | Independent high-entropy key for sender digests |

Use a secret manager. Generate the verification and digest keys independently with at least 32 random bytes each, encoded as base64url. Rotating the digest key invalidates existing sender matches. Remove those links and pair again. Keep credentials out of query logs, source, browser environment variables, screenshots and support tickets.

1. Set only `META_VERIFY_TOKEN` and redeploy with `WHATSAPP_ENABLED` unset or false. In Meta, enter `https://josephai.online/api/meta/whatsapp` as the callback URL and the same token in the Verify token field. Choose **Verify and save**. A valid GET returns the numeric challenge as plain text. POST requests still return 404 and Track stays disabled. Remove the verification token and redeploy to disable GET as well.
2. While the app is unpublished, set `META_APP_SECRET` and `WHATSAPP_ENABLED=webhook-test` and redeploy. Run the messages field test in Meta. This mode validates the signature and WhatsApp envelope, returns 200 and discards the event. It requires no messaging token. It never links accounts, writes purchases or sends replies. Do not use it for a published app because deliveries will be acknowledged without processing them.
3. Configure a test business number and the remaining variables. Use the WhatsApp Business Account ID and phone number ID from WhatsApp API setup. The app ID and business portfolio ID serve different purposes.
4. Set `WHATSAPP_ENABLED=pilot` with `WHATSAPP_PILOT_USER_ID` and redeploy. The public capabilities response stays off. Only the designated account can pair through Track and record expenses. Existing links can still be revoked. Subscribe the correct business account to the messages field and check that the app can receive events from the chosen number.
5. Run the acceptance checks with the pilot account. Confirm that the host forwards the unmodified request body and invalid signatures are rejected. Set `WHATSAPP_ENABLED=true` only when ready for general availability. This setting removes the account restriction even if a pilot ID is still present.

## Acceptance and operations

1. Use a dedicated test account with a saved plan and a matching WhatsApp number. Select Track, opt in, and send the generated LINK message within five minutes. Check the connection in Track.
2. Send `SPENT 2500.50 food Lunch`. Refresh Track and verify one purchase for ₦2,500.50. Confirm the recorded date, XP and burn rate. Manual balances must remain unchanged.
3. Send STOP or disconnect in Track. A subsequent expense must create no record. Confirm a second account cannot see the purchase. Erasing planning data cascades to the link.
4. Disable WHATSAPP_ENABLED and redeploy to halt intake. Investigate failures using status codes only. Never log the raw event, signature, pairing code, sender or message. Delivery acknowledgements are best effort and may be suppressed for rapid entries. Verify the purchase list before sending a new message.

Pairing expires after 30 days. The server processes recognized text messages from a matching numeric WhatsApp sender. It ignores unsupported identifiers, media, status callbacks and invalid commands. Expenses older than ten minutes are ignored. A delayed STOP can still revoke its link. Distinct WhatsApp message IDs represent distinct entries. Sending the same text again is a new purchase. Provider retries reuse the same ID and cannot duplicate a purchase or restore one deleted by the user.

The application never interprets incoming text as a bank alert. Existing purchase limits and XP rules apply. Acknowledgements contain no amounts or labels from the user's data. The hosted callback, delivery and actual number ownership must be verified with Meta before rollout.

[Meta webhook validation](https://developers.facebook.com/docs/graph-api/webhooks/getting-started) · [Meta Cloud API messages](https://www.postman.com/meta/whatsapp-business-platform/request/8gvd47s/send-text-message)

SR
