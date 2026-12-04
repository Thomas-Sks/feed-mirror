# Requirements: group feed runs on the server

## Context
An audit found that in group mode the join response told each phone which feed it got (`mode`), and that phones
submitted their own profile numbers. Anyone with developer tools could read their half or send forged numbers.

## User stories
1. As a participant, I cannot find out which feed I got before the host reveals it, even by reading network traffic.
2. As a host, the numbers I compare at the debrief come from the server, not from what phones claim.
3. As a participant, my swipe feels the same as in solo mode (one tap, next post).

## Acceptance criteria (EARS)
- WHEN a participant joins THE SYSTEM SHALL return a participant id and the mood setting, and SHALL NOT return the assigned feed.
- WHEN a participant reacts to a post THE SYSTEM SHALL pick the next post on the server with the participant's assigned feed and return only the post and the step.
- WHEN the 40th reaction arrives THE SYSTEM SHALL compute the agent seed and the mirror summary on the server, mark the participant as finished, and return the history and profile.
- WHILE the room is not in the results state, no API response to a participant SHALL contain the words "engagement", "remedies" or a "mode" field.
- IF a reaction is not one of like, notForMe, share, next, or the dwell time is outside 0-20 000 ms, THEN THE SYSTEM SHALL reject or clamp it.
- WHEN the room is in the results state THE SYSTEM SHALL reveal each participant's feed to that participant only.
- Rate limits SHALL use the last X-Forwarded-For entry behind the trusted load balancer, so a forged prefix cannot bypass them.
