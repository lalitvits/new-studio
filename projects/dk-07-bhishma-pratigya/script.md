**श्रीकृष्ण ने अपनी ही कसम क्यों तोड़ी?** (dharam.gita.gyan #7) · 91 words · 31.97 s, voice 30.8 s (limit 32, creator's length)
Status: Bhishma locked; voice, word clock, 16 shots and 1 s sheet built; waiting for the creator's OK before rendering
*Frame 0: Krishna on the battlefield at dusk, a broken chariot wheel raised over his head (resolute, not angry); hook text: कृष्ण ने अपनी कसम क्यों तोड़ी?* · share test 4/4 · feeling: shock → goosebumps → warmth
Source: Mahabharata, Bhishma Parva (Krishna rushes at Bhishma on day 3 and day 9; Bhishma welcomes him; Arjun holds his legs and stops him at the tenth step); Krishna's vow not to fight: Udyoga Parva.
Popular tradition, not in Vyasa: Bhishma's vow (Surdas pad "आजु जो हरिहिं न सस्त्र गहाऊँ"), the chariot wheel (Vyasa: discus on day 3, whip on day 9), Bhishma laying the bow down. Said as "कथा है कि".
Imagined: no (traditional story, popular telling)

1 SUTRADHAR: श्रीकृष्ण ने शस्त्र न उठाने की कसम खाई थी… फिर खुद क्यों तोड़ दी?
2 SUTRADHAR: कथा है कि भीष्म पितामह ने भी प्रतिज्ञा ली थी—
3 BHISHMA:   या तो मैं अर्जुन को हराऊँगा, या कृष्ण से शस्त्र उठवाऊँगा!
4 SUTRADHAR: अर्जुन घायल हुए, तो श्रीकृष्ण रथ से कूदे…
5 SUTRADHAR: टूटा पहिया उठाया, और भीष्म की ओर दौड़ पड़े!
6 SUTRADHAR: पर भीष्म डरे नहीं… धनुष रखकर, हाथ जोड़ मुस्कुराए।
   (0.6 s silence, flute only)
7 SUTRADHAR: प्रभु ने अपनी नहीं, अपने भक्त की प्रतिज्ञा सच्ची की।
8 SUTRADHAR: सच्चे भक्त की लाज, भगवान हमेशा रखते हैं।
9 SUTRADHAR: किसी अपने को Share करो… और ऐसी कथाओं के लिए Follow करो!

On-screen (middle band, y 330-1350, inside the 3:4 grid crop): कृष्ण ने अपनी कसम क्यों तोड़ी? · भीष्म की भीषण प्रतिज्ञा! · रथ का पहिया बना शस्त्र! ·
भीष्म डरने के बजाय मुस्कुराए! · भक्त के लिए खुद हार गए प्रभु · Share करो + Follow @dharam.gita.gyan (pill ≥ 6 s)
Plant and return: the wheel raised in fury at frame 0 → set down gently at the end.
Voices: Sutradhar = Charon (tempo 1.12); Bhishma = Algenib (old, deep, tempo 1.05).
Voice fix: in the batch take Gemini skipped line 8 and read line 9 twice, and the split cut 'की' off line 7. Lines 7-8 made again in one
request (fix_lines78.py; the model read the direction aloud first, cut at 11.7 s); a click at the splice silenced; the pause before line 7
cut 0.9 → 0.6 s. Whole track then transcribed word for word = script. Whisper (wordclock workflow) skipped line 8 too, so the word clock is
built from the real pauses (PIECES in make_project.py), checked against Whisper up to line 7 (within ~0.3 s).
Camera, new in this reel: dutch roll settling on frame 0; crash zoom on 'हराऊँगा'; roll through the leap (the one whip); dolly zoom
(vertigo) on 'पर भीष्म डरे नहीं'; reverse vertigo as Krishna softens; slow arc + pull-out at the end. (renderer.js: shot.roll, shot.vertigo)
Drift: 105 → 83 words (dropped "महाभारत में", "हैरानी की बात ये थी कि", "अनसुनी"); "कथा है कि" added; Bhishma speaks his own vow; emoji not drawn on screen.
