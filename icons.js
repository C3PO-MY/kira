/* Kira illustrations: food drawings + Tupat the ketupat. All plain SVG strings. */
(function () {
  const S = 'stroke="#2A1A12"';
  const F = {
    tt: `<g fill="none" stroke="#B9A89A" stroke-width="2.2" stroke-linecap="round"><path d="M26 13 C22 9 30 7 26 2"/><path d="M36 13 C32 9 40 7 36 2"/></g>
      <path d="M47 27 C57 27 57 44 46 44" fill="none" ${S} stroke-width="3.2" stroke-linecap="round"/>
      <path d="M15 18 L49 18 L46 56 Q46 59 43 59 L21 59 Q18 59 18 56 Z" fill="#C98B55" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M15.6 18 L48.4 18 L47.7 26 Q32 30 16.3 26 Z" fill="#F4E3C6" ${S} stroke-width="2" stroke-linejoin="round"/>
      <circle cx="24" cy="21" r="1.6" fill="#fff"/><circle cx="38" cy="22" r="1.3" fill="#fff"/>
      <path d="M22.5 31 L23.5 52" stroke="#E8BC8C" stroke-width="3" stroke-linecap="round"/>`,
    tehpeng: `<path d="M40 2 L35 30" stroke="#C8361D" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M17 10 L47 10 L43 58 Q43 60 41 60 L23 60 Q21 60 21 58 Z" fill="#D9A06A" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M17 10 L47 10 L46 24 L18 24 Z" fill="#EFD5B3" ${S} stroke-width="2" stroke-linejoin="round"/>
      <rect x="21" y="14" width="9" height="9" rx="2" fill="#fff" fill-opacity=".85" ${S} stroke-width="1.4" transform="rotate(-10 25 18)"/>
      <rect x="31" y="27" width="9" height="9" rx="2" fill="#fff" fill-opacity=".75" ${S} stroke-width="1.4" transform="rotate(12 35 31)"/>
      <rect x="24" y="39" width="8" height="8" rx="2" fill="#fff" fill-opacity=".6" ${S} stroke-width="1.4" transform="rotate(-6 28 43)"/>`,
    kopi: `<g fill="none" stroke="#B9A89A" stroke-width="2.2" stroke-linecap="round"><path d="M27 18 C23 14 31 12 27 7"/><path d="M37 18 C33 14 41 12 37 7"/></g>
      <ellipse cx="32" cy="54" rx="26" ry="6.5" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M49 31 C58 31 58 43 47 43" fill="none" ${S} stroke-width="2.8" stroke-linecap="round"/>
      <path d="M13 26 L51 26 Q49 51 32 51 Q15 51 13 26 Z" fill="#FFFDF7" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M13.8 31 L50.2 31" stroke="#1E6B3C" stroke-width="3"/>
      <circle cx="32" cy="40" r="3.4" fill="#E58BA3" ${S} stroke-width="1.2"/><circle cx="24" cy="39" r="1.8" fill="#1E6B3C"/><circle cx="40" cy="39" r="1.8" fill="#1E6B3C"/>
      <ellipse cx="32" cy="26" rx="19" ry="4.2" fill="#5A3218" ${S} stroke-width="2"/>`,
    milo: `<path d="M17 13 L47 13 L43 58 Q43 60 41 60 L23 60 Q21 60 21 58 Z" fill="#6B3E22" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M15 14 Q32 0 49 14 Z" fill="#9A6440" ${S} stroke-width="2" stroke-linejoin="round"/>
      <g fill="#C8956B"><circle cx="26" cy="10" r="1.3"/><circle cx="33" cy="7" r="1.3"/><circle cx="39" cy="10" r="1.3"/></g>
      <rect x="22" y="22" width="9" height="9" rx="2" fill="#fff" fill-opacity=".55" ${S} stroke-width="1.4" transform="rotate(-10 26 26)"/>
      <rect x="32" y="33" width="8" height="8" rx="2" fill="#fff" fill-opacity=".45" ${S} stroke-width="1.4" transform="rotate(10 36 37)"/>`,
    iced: `<path d="M41 2 L36 28" stroke="#1E6B3C" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M17 10 L47 10 L43 58 Q43 60 41 60 L23 60 Q21 60 21 58 Z" fill="#F29BB4" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M18.4 26 L45.6 26 L43.6 52 L20.4 52 Z" fill="#E5708F" opacity=".55"/>
      <rect x="22" y="14" width="9" height="9" rx="2" fill="#fff" fill-opacity=".85" ${S} stroke-width="1.4" transform="rotate(-10 26 18)"/>
      <rect x="32" y="22" width="8" height="8" rx="2" fill="#fff" fill-opacity=".75" ${S} stroke-width="1.4" transform="rotate(12 36 26)"/>
      <circle cx="46" cy="12" r="6" fill="#A8D98A" ${S} stroke-width="1.6"/>`,
    roti: `<ellipse cx="29" cy="42" rx="26" ry="15" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M10 41 C10 30 22 27 30 28 C40 29 47 34 46 41 C45 49 34 52 26 51 C17 50 10 47 10 41 Z" fill="#E9B45E" ${S} stroke-width="2" stroke-linejoin="round"/>
      <g fill="none" stroke="#B7782F" stroke-width="1.6" stroke-linecap="round"><path d="M16 40 Q26 32 38 37"/><path d="M18 45 Q29 48 40 42"/><path d="M24 40 Q29 37 33 40"/></g>
      <path d="M40 22 Q41 34 51 34 Q61 34 62 22 Z" fill="#FFFDF7" ${S} stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="51" cy="22" rx="11" ry="4.5" fill="#E8A825" ${S} stroke-width="2"/>`,
    toast: `<path d="M12 20 C12 10 24 8 32 8 C40 8 52 10 52 20 L50 54 L14 54 Z" fill="#D99A4E" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M17 22 C17 15 26 13 32 13 C38 13 47 15 47 22 L45.5 49 L18.5 49 Z" fill="#F2D39A"/>
      <path d="M20 30 L44 30 L43 38 L21 38 Z" fill="#7FB04A" ${S} stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="26" y="40" width="12" height="5" rx="1.5" fill="#FFF3B0" ${S} stroke-width="1.3"/>`,
    nlag: `<path d="M3 40 C8 18 40 8 61 18 C63 40 47 59 22 59 C9 59 1 51 3 40 Z" fill="#3E9B57" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M8 47 L57 21" stroke="#8FD19B" stroke-width="1.6"/>
      <path d="M7 30 Q9 20 18 22 Q24 28 18 34 Q11 37 7 30 Z" fill="#A0521F" ${S} stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="29" cy="36" rx="12" ry="9" fill="#FFFDF7" ${S} stroke-width="2"/>
      <ellipse cx="43" cy="27" rx="7" ry="5" fill="#C8361D" ${S} stroke-width="1.8"/>
      <ellipse cx="45" cy="42" rx="7" ry="5" fill="#FFFDF7" ${S} stroke-width="1.8"/><circle cx="45" cy="42" r="3" fill="#F2B632"/>
      <circle cx="21" cy="49" r="3.5" fill="#A8D98A" ${S} stroke-width="1.4"/><circle cx="28" cy="51" r="3.5" fill="#A8D98A" ${S} stroke-width="1.4"/>`,
    ckt: `<ellipse cx="32" cy="41" rx="29" ry="16" fill="#FFFDF7" ${S} stroke-width="2"/>
      <ellipse cx="32" cy="38" rx="21" ry="11" fill="#8A4E22" ${S} stroke-width="2"/>
      <g fill="none" stroke="#C07A3E" stroke-width="2.4" stroke-linecap="round"><path d="M15 37 Q23 31 31 37 T47 36"/><path d="M17 42 Q25 36 33 42 T46 41"/></g>
      <path d="M20 31 C20 25 29 25 29 30 C26 29 23 30 23 33 Z" fill="#F28C5B" ${S} stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M37 30 C37 24 46 24 46 29 C43 28 40 29 40 32 Z" fill="#F28C5B" ${S} stroke-width="1.5" stroke-linejoin="round"/>
      <g stroke="#3E9B57" stroke-width="2.2" stroke-linecap="round"><path d="M30 33 L34 31"/><path d="M26 41 L29 44"/><path d="M42 36 L45 37"/></g>`,
    nasgor: `<ellipse cx="32" cy="42" rx="29" ry="15" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M10 42 C10 28 20 22 32 22 C44 22 54 28 54 42 Q32 50 10 42 Z" fill="#D98A4A" ${S} stroke-width="2" stroke-linejoin="round"/>
      <g fill="#3E9B57"><circle cx="18" cy="38" r="1.5"/><circle cx="44" cy="40" r="1.5"/></g><g fill="#C8361D"><circle cx="22" cy="42" r="1.4"/><circle cx="48" cy="36" r="1.3"/></g>
      <path d="M20 27 C18 19 28 15 33 18 C40 14 47 20 43 26 C45 31 36 33 31 30 C25 33 18 31 20 27 Z" fill="#FFFDF7" ${S} stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="32" cy="24" r="4.6" fill="#F2B632" ${S} stroke-width="1.4"/>`,
    kandar: `<path d="M3 41 C7 21 40 11 61 20 C63 42 47 59 22 59 C9 59 1 52 3 41 Z" fill="#2F7D3B" ${S} stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="27" cy="37" rx="15" ry="11" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M15 44 C20 36 36 35 44 42 C47 50 30 54 20 51 C15 49 13 47 15 44 Z" fill="#C4701E" ${S} stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M42 24 C49 20 57 25 56 32 C55 39 46 40 42 36 C39 32 38 27 42 24 Z" fill="#9A4E1E" ${S} stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="49" cy="46" rx="6" ry="4.5" fill="#5DAE52" ${S} stroke-width="1.6"/>`,
    meegor: `<ellipse cx="32" cy="42" rx="29" ry="15" fill="#FFFDF7" ${S} stroke-width="2"/>
      <ellipse cx="30" cy="39" rx="20" ry="11" fill="#E0862F" ${S} stroke-width="2"/>
      <g fill="none" stroke="#F6B84C" stroke-width="2.2" stroke-linecap="round"><path d="M14 38 C18 32 24 44 28 37 C32 31 36 43 42 36"/><path d="M16 43 C20 38 26 48 31 42 C35 37 40 46 45 41"/></g>
      <path d="M34 45 L41 40" stroke="#3E9B57" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="51" cy="29" r="6" fill="#A8D98A" ${S} stroke-width="1.8"/><circle cx="51" cy="29" r="3.6" fill="#D6F2BF"/>`,
    cr: `<ellipse cx="32" cy="42" rx="29" ry="15" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M8 42 C8 30 14 24 22 24 C30 24 34 30 34 42 Q21 47 8 42 Z" fill="#FFF2CF" ${S} stroke-width="2" stroke-linejoin="round"/>
      <g ${S} stroke-width="1.6" stroke-linejoin="round" fill="#F3D9B5"><path d="M32 34 L46 30 L48 35 L34 39 Z"/><path d="M34 39 L48 35 L50 40 L36 44 Z"/><path d="M36 44 L50 40 L51 45 L38 48 Z"/></g>
      <circle cx="14" cy="50" r="3.2" fill="#A8D98A" ${S} stroke-width="1.3"/>
      <circle cx="54" cy="22" r="6" fill="#FFFDF7" ${S} stroke-width="1.6"/><circle cx="54" cy="22" r="3.8" fill="#C8361D"/>`,
    laksa: `<path d="M6 28 Q8 58 32 58 Q56 58 58 28 Z" fill="#FFFDF7" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M10 38 Q32 44 54 38" stroke="#C8361D" stroke-width="2.4" fill="none"/>
      <ellipse cx="32" cy="28" rx="26" ry="8" fill="#E0782A" ${S} stroke-width="2"/>
      <g fill="none" stroke="#F6D36A" stroke-width="2" stroke-linecap="round"><path d="M14 28 C18 24 22 32 26 27"/><path d="M36 30 C40 25 44 32 48 27"/></g>
      <rect x="26" y="22" width="7" height="7" rx="1.5" fill="#C88A3E" ${S} stroke-width="1.3" transform="rotate(-12 29 25)"/>
      <path d="M38 23 C38 18 46 18 46 22 C43 21 41 22 41 25 Z" fill="#F28C5B" ${S} stroke-width="1.4" stroke-linejoin="round"/>`,
    karipap: `<ellipse cx="32" cy="52" rx="24" ry="4" fill="#2A1A12" opacity=".15"/>
      <path d="M8 46 C8 22 56 22 56 46 Z" fill="#E2A04B" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M11 43 C12 27 52 27 53 43" fill="none" stroke="#B7782F" stroke-width="3.6" stroke-dasharray="2.2 3" stroke-linecap="round"/>
      <path d="M19 38 C22 33 30 31 36 32" fill="none" stroke="#F6CE86" stroke-width="2.6" stroke-linecap="round"/>`,
    kuih: `<ellipse cx="32" cy="54" rx="24" ry="4" fill="#2A1A12" opacity=".15"/>
      <path d="M12 22 L44 14 L54 22 L54 48 L22 56 L12 48 Z" fill="#FFFDF7" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M12 22 L22 30 L54 22" fill="none" ${S} stroke-width="2" stroke-linejoin="round"/><path d="M22 30 L22 56" ${S} stroke-width="2"/>
      <g stroke-width="5"><path d="M13 30 L21 36" stroke="#E5708F"/><path d="M13 38 L21 44" stroke="#3E9B57"/><path d="M23 37 L53 29" stroke="#E5708F"/><path d="M23 45 L53 37" stroke="#3E9B57"/></g>
      <path d="M17 21 L44 15 L50 20 L23 27 Z" fill="#F29BB4"/>`,
    rice: `<ellipse cx="32" cy="46" rx="27" ry="12" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M14 44 C14 30 22 22 32 22 C42 22 50 30 50 44 Q32 50 14 44 Z" fill="#FFF8E7" ${S} stroke-width="2" stroke-linejoin="round"/>
      <g fill="#E8DCC0"><ellipse cx="26" cy="32" rx="2" ry="1"/><ellipse cx="34" cy="29" rx="2" ry="1"/><ellipse cx="40" cy="36" rx="2" ry="1"/><ellipse cx="28" cy="40" rx="2" ry="1"/></g>`,
    egg: `<ellipse cx="32" cy="46" rx="28" ry="12" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M12 36 C10 24 24 18 32 21 C42 16 56 24 52 35 C56 46 40 50 32 46 C22 50 8 46 12 36 Z" fill="#FFFFFF" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M14 38 C18 44 26 46 32 44" fill="none" stroke="#D99A4E" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32" cy="33" r="8" fill="#F2B632" ${S} stroke-width="1.8"/><circle cx="29.5" cy="30.5" r="2.2" fill="#FFF3C4"/>`,
    chicken: `<path d="M20 40 C12 34 14 20 26 16 C38 12 50 20 50 30 C50 40 40 46 32 44 L18 54 C14 57 9 52 13 48 Z" fill="#B05A22" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M24 22 C30 18 40 20 44 26" fill="none" stroke="#D98A4A" stroke-width="3" stroke-linecap="round"/>
      <g fill="#7A3A12"><circle cx="30" cy="30" r="1.6"/><circle cx="38" cy="34" r="1.4"/><circle cx="26" cy="36" r="1.2"/></g>
      <path d="M13 48 L9 52 M11 46 L6 47" ${S} stroke-width="3" stroke-linecap="round"/>`,
    bakso: `<path d="M6 28 Q8 58 32 58 Q56 58 58 28 Z" fill="#FFFDF7" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M10 38 Q32 44 54 38" stroke="#1E6B3C" stroke-width="2.4" fill="none"/>
      <ellipse cx="32" cy="28" rx="26" ry="8" fill="#C9A06A" ${S} stroke-width="2"/>
      <g fill="none" stroke="#F6D36A" stroke-width="2" stroke-linecap="round"><path d="M12 29 C16 26 20 32 24 28"/></g>
      <g fill="#8A5A3A" ${S} stroke-width="1.5"><circle cx="24" cy="24" r="5.5"/><circle cx="36" cy="22" r="5.5"/><circle cx="44" cy="28" r="5"/></g>
      <g fill="#B07A50"><circle cx="22.5" cy="22.5" r="1.4"/><circle cx="34.5" cy="20.5" r="1.4"/><circle cx="42.5" cy="26.5" r="1.3"/></g>
      <g fill="#3E9B57"><circle cx="30" cy="31" r="1.5"/><circle cx="50" cy="24" r="1.4"/><circle cx="16" cy="26" r="1.3"/></g>`,
    gado: `<ellipse cx="32" cy="42" rx="29" ry="15" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M12 41 C14 30 24 26 32 27 C42 26 52 31 52 41 Q32 49 12 41Z" fill="#7FB04A" ${S} stroke-width="2" stroke-linejoin="round"/>
      <g fill="#F28C3B" ${S} stroke-width="1.2"><rect x="17" y="32" width="8" height="4" rx="1.5"/><rect x="39" y="33" width="8" height="4" rx="1.5"/></g>
      <ellipse cx="31" cy="34" rx="5.5" ry="3.8" fill="#FFFDF7" ${S} stroke-width="1.2"/><circle cx="31" cy="34" r="2.2" fill="#F2B632"/>
      <path d="M15 39 C23 34 30 42 38 37 C42 35 46 38 49 39" fill="none" stroke="#A86A2A" stroke-width="4" stroke-linecap="round"/>
      <path d="M40 17 C46 11 57 13 59 20 C55 25 44 25 40 17Z" fill="#F6E2A8" ${S} stroke-width="1.5" stroke-linejoin="round"/>`,
    rendang: `<ellipse cx="32" cy="44" rx="28" ry="13" fill="#FFFDF7" ${S} stroke-width="2"/>
      <path d="M11 43 C13 32 51 30 53 43 Q32 51 11 43Z" fill="#6B3A1C" ${S} stroke-width="2" stroke-linejoin="round"/>
      <g fill="#4A260F" ${S} stroke-width="1.4" stroke-linejoin="round"><path d="M17 37 L28 33 L30 40 L19 43Z"/><path d="M32 32 L43 31 L45 38 L33 40Z"/><path d="M25 42 L36 41 L37 47 L26 47Z"/></g>
      <g fill="#A0522D"><circle cx="41" cy="43" r="1.6"/><circle cx="21" cy="46" r="1.3"/><circle cx="38" cy="35" r="1.1"/></g>
      <path d="M45 26 C49 19 56 21 53 28" fill="none" stroke="#3E9B57" stroke-width="2.4" stroke-linecap="round"/>`,
    tofu: `<ellipse cx="32" cy="50" rx="27" ry="9" fill="#FFFDF7" ${S} stroke-width="2"/>
      <g ${S} stroke-width="1.8" stroke-linejoin="round"><path d="M9 34 L23 30 L31 36 L17 40Z" fill="#F6CE86"/><path d="M9 34 L17 40 L17 50 L9 44Z" fill="#D99A4E"/><path d="M17 40 L31 36 L31 46 L17 50Z" fill="#E2A04B"/></g>
      <g ${S} stroke-width="1.8" stroke-linejoin="round"><path d="M31 26 L45 22 L53 28 L39 32Z" fill="#F6CE86"/><path d="M31 26 L39 32 L39 42 L31 36Z" fill="#D99A4E"/><path d="M39 32 L53 28 L53 38 L39 42Z" fill="#E2A04B"/></g>
      <g fill="#C27E30"><circle cx="22" cy="44" r="1"/><circle cx="46" cy="34" r="1"/><circle cx="25" cy="35" r="0.9"/></g>`,
    burger: `<path d="M10 30 C10 15 54 15 54 30 Z" fill="#E2A04B" ${S} stroke-width="2" stroke-linejoin="round"/>
      <g fill="#FFF3C4"><ellipse cx="22" cy="23" rx="1.8" ry="1"/><ellipse cx="32" cy="20" rx="1.8" ry="1"/><ellipse cx="42" cy="23" rx="1.8" ry="1"/></g>
      <path d="M8 32 Q14 36 20 32 Q26 36 32 32 Q38 36 44 32 Q50 36 56 32" fill="none" stroke="#5DAE52" stroke-width="4" stroke-linecap="round"/>
      <rect x="9" y="34" width="46" height="5" rx="2.5" fill="#F2B632" ${S} stroke-width="1.5"/>
      <rect x="10" y="38" width="44" height="8" rx="4" fill="#6B3A1C" ${S} stroke-width="2"/>
      <path d="M10 47 H54 Q54 56 46 56 H18 Q10 56 10 47 Z" fill="#E2A04B" ${S} stroke-width="2" stroke-linejoin="round"/>`,
    fries: `<g ${S} stroke-width="1.5" fill="#F6CE5A"><rect x="17" y="9" width="6" height="30" rx="2" transform="rotate(-10 20 24)"/><rect x="24" y="6" width="6" height="32" rx="2" transform="rotate(-3 27 22)"/><rect x="31" y="5" width="6" height="32" rx="2"/><rect x="38" y="7" width="6" height="30" rx="2" transform="rotate(6 41 22)"/><rect x="43" y="10" width="6" height="28" rx="2" transform="rotate(12 46 24)"/></g>
      <path d="M13 26 L51 26 L46 58 L18 58 Z" fill="#C8361D" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M25 40 Q32 47 39 40" fill="none" stroke="#F2B632" stroke-width="3" stroke-linecap="round"/>`,
    pizza: `<path d="M8 14 Q32 4 56 14 L32 60 Z" fill="#F6CE5A" ${S} stroke-width="2" stroke-linejoin="round"/>
      <path d="M8 14 Q32 4 56 14 L53 20 Q32 11 11 20 Z" fill="#D99A4E" ${S} stroke-width="1.6" stroke-linejoin="round"/>
      <g fill="#C8361D" ${S} stroke-width="1.2"><circle cx="24" cy="24" r="4"/><circle cx="39" cy="25" r="4"/><circle cx="31" cy="38" r="3.5"/></g>
      <g fill="#3E9B57"><circle cx="31" cy="27" r="1.4"/><circle cx="37" cy="34" r="1.3"/><circle cx="26" cy="32" r="1.2"/></g>`,
    nuggets: `<ellipse cx="32" cy="50" rx="27" ry="9" fill="#FFFDF7" ${S} stroke-width="2"/>
      <g ${S} stroke-width="1.8" fill="#E2A04B" stroke-linejoin="round"><path d="M9 38 C7 30 17 26 23 30 C29 28 31 38 25 42 C19 46 11 44 9 38Z"/><path d="M29 32 C29 24 41 22 45 28 C51 30 49 40 43 42 C37 44 29 40 29 32Z"/><path d="M21 47 C19 41 29 39 33 43 C37 45 35 51 29 51 C25 52 21 51 21 47Z"/></g>
      <g fill="#C27E30"><circle cx="17" cy="36" r="1"/><circle cx="39" cy="32" r="1"/><circle cx="28" cy="46" r="1"/></g>
      <path d="M46 14 H58 L56 24 H48 Z" fill="#C8361D" ${S} stroke-width="1.6" stroke-linejoin="round"/>`,
    hotdog: `<path d="M6 36 C6 27 58 27 58 36 C58 46 6 46 6 36Z" fill="#E2A04B" ${S} stroke-width="2"/>
      <path d="M4 33 C4 27 60 27 60 33 C60 39 4 39 4 33Z" fill="#B5522B" ${S} stroke-width="2"/>
      <path d="M12 33 Q16 29 20 33 T28 33 T36 33 T44 33 T52 33" fill="none" stroke="#F2B632" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M12 38 Q22 42 32 39 Q42 42 52 38" fill="none" stroke="#7A3A12" stroke-width="3" stroke-linecap="round"/>`,
    sate: `<ellipse cx="34" cy="50" rx="26" ry="9" fill="#FFFDF7" ${S} stroke-width="2"/>
      <ellipse cx="46" cy="48" rx="9" ry="5" fill="#C8843A" ${S} stroke-width="1.6"/>
      <g stroke="#B7926B" stroke-width="2" stroke-linecap="round"><path d="M6 44 L44 12"/><path d="M12 50 L50 18"/></g>
      <g ${S} stroke-width="1.5" fill="#9A4E1E"><rect x="16" y="26" width="9" height="8" rx="2" transform="rotate(-40 20 30)"/><rect x="25" y="19" width="9" height="8" rx="2" transform="rotate(-40 29 23)"/><rect x="22" y="32" width="9" height="8" rx="2" transform="rotate(-40 26 36)"/><rect x="31" y="25" width="9" height="8" rx="2" transform="rotate(-40 35 29)"/></g>`
  };

  window.kiraFood = function (key, size) {
    const body = F[key] || F.kandar;
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
  };

  let uidN = 0;
  window.kiraTupat = function (pose, size, label) {
    const u = 't' + (++uidN);
    const w = size, h = Math.round(size * 128 / 120);
    const body = 'M60 13 C78 13 113 46 113 62 C113 78 78 110 60 110 C42 110 7 78 7 62 C7 46 42 13 60 13 Z';
    const arm = (cx, cy, rot) => `<ellipse cx="${cx}" cy="${cy}" rx="8.5" ry="12.5" transform="rotate(${rot} ${cx} ${cy})" fill="url(#tl${u})" filter="url(#tz${u})"/>`;
    let arms = '';
    if (pose === 'wave') {
      arms = arm(13, 78, 32) + `<g><animateTransform attributeName="transform" type="rotate" values="0 100 58; -16 100 58; 0 100 58" dur="1.4s" repeatCount="indefinite"/>${arm(108, 42, 28)}</g>`;
    } else {
      arms = arm(12, 42, -28) + arm(108, 42, 28);
    }
    const face = pose === 'cheer'
      ? `<path d="M41 61 Q48 52 55 61" fill="none" stroke="#2A140A" stroke-width="3.4" stroke-linecap="round"/><path d="M65 61 Q72 52 79 61" fill="none" stroke="#2A140A" stroke-width="3.4" stroke-linecap="round"/><path d="M50.5 69 Q60 86 69.5 69 Z" fill="#5A1E14"/><ellipse cx="60" cy="78" rx="5" ry="3" fill="#FF7A8A"/>`
      : `<ellipse cx="48" cy="60" rx="6.6" ry="8.2" fill="url(#te${u})"/><ellipse cx="72" cy="60" rx="6.6" ry="8.2" fill="url(#te${u})"/><circle cx="50.4" cy="56.6" r="2.7" fill="#fff"/><circle cx="74.4" cy="56.6" r="2.7" fill="#fff"/><circle cx="46" cy="63.5" r="1.2" fill="#fff" opacity=".85"/><circle cx="70" cy="63.5" r="1.2" fill="#fff" opacity=".85"/><path d="M53 72 Q60 79 67 72" fill="none" stroke="#3A1A10" stroke-width="2.8" stroke-linecap="round"/>`;
    const sparkle = pose === 'cheer'
      ? `<path d="M24 16 L27 24 L35 27 L27 30 L24 38 L21 30 L13 27 L21 24 Z" fill="#F2B632"/><path d="M100 6 L102 11 L107 13 L102 15 L100 20 L98 15 L93 13 L98 11 Z" fill="#FFFDF7"/>`
      : '';
    return `<svg width="${w}" height="${h}" viewBox="0 0 120 128" role="img" aria-label="${label || 'Tupat the ketupat'}" style="overflow:visible">
      <defs>
        <radialGradient id="tb${u}" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#C8F7B0"/><stop offset=".38" stop-color="#6CCB62"/><stop offset=".78" stop-color="#2F8A40"/><stop offset="1" stop-color="#1A5C2C"/></radialGradient>
        <radialGradient id="tl${u}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="#B4EE9C"/><stop offset=".55" stop-color="#4FAE52"/><stop offset="1" stop-color="#1E6630"/></radialGradient>
        <radialGradient id="te${u}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#6B4430"/><stop offset="1" stop-color="#120905"/></radialGradient>
        <radialGradient id="tc${u}"><stop offset="0" stop-color="#FF86A8" stop-opacity=".95"/><stop offset="1" stop-color="#FF86A8" stop-opacity="0"/></radialGradient>
        <linearGradient id="tf${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B8EE98"/><stop offset="1" stop-color="#2A7A38"/></linearGradient>
        <filter id="tz${u}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
        <filter id="ts${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
        <clipPath id="tk${u}"><path d="${body}"/></clipPath>
      </defs>
      <ellipse cx="60" cy="122" rx="36" ry="5" fill="#2A1A12" opacity=".22" filter="url(#ts${u})"/>
      <path d="M59 16 C52 2 38 -1 29 5 C40 6 50 10 57 18 Z" fill="url(#tf${u})"/>
      <path d="M61 16 C68 1 85 -1 93 6 C82 7 72 11 63 18 Z" fill="url(#tf${u})"/>
      ${arms}
      <ellipse cx="44" cy="112" rx="12" ry="8.5" fill="url(#tl${u})" filter="url(#tz${u})"/>
      <ellipse cx="76" cy="112" rx="12" ry="8.5" fill="url(#tl${u})" filter="url(#tz${u})"/>
      <path d="${body}" fill="url(#tb${u})" filter="url(#tz${u})"/>
      <g clip-path="url(#tk${u})">
        <g stroke="#164F25" stroke-opacity=".28" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0 -21 L120 99"/><path d="M0 27 L120 147"/><path d="M0 100 L120 -20"/><path d="M0 148 L120 28"/></g>
        <g stroke="#E4FFD6" stroke-opacity=".42" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M0 -23 L120 97"/><path d="M0 25 L120 145"/><path d="M0 98 L120 -22"/><path d="M0 146 L120 26"/></g>
        <ellipse cx="78" cy="96" rx="40" ry="22" fill="#0E3D1A" opacity=".22" filter="url(#ts${u})"/>
      </g>
      <ellipse cx="42" cy="36" rx="17" ry="9" transform="rotate(-38 42 36)" fill="#fff" opacity=".5" filter="url(#ts${u})"/>
      ${face}
      <ellipse cx="36" cy="72" rx="9" ry="5.5" fill="url(#tc${u})"/><ellipse cx="84" cy="72" rx="9" ry="5.5" fill="url(#tc${u})"/>
      ${sparkle}
    </svg>`;
  };
})();
