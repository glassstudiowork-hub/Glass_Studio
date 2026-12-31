/**
 * GLASSSTUDIO - GRAYZO INTERACTIVE ENGINE
 * Sticky Navbar, Dropdowns, Continuous Track, Multi-select Form & Modals
 */

const SITE_BASE_URL = (document.currentScript && document.currentScript.src)
  ? document.currentScript.src.replace(/[^/]*$/, '')
  : '/';

function resolveSiteUrl(url) {
  if (!url || url.startsWith('#') || window.location.protocol !== 'file:') return url;
  if (!url.startsWith('/')) return url;
  let rel = url.slice(1);
  if (!rel || rel.endsWith('/')) rel += 'index.html';
  return SITE_BASE_URL + rel;
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navbar on Scroll
  const navbar = document.querySelector('.site-navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 25) {
        navbar.classList.add('navbar-scrolled');
      } else {
        navbar.classList.remove('navbar-scrolled');
      }
    });
  }

  // 2. Mobile Navbar Toggler Close on Navlink Click
  const navCollapse = document.getElementById('navbarCollapse');
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link:not(.dropdown-toggle)');
  if (navCollapse) {
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth < 992) {
          const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
          if (bsCollapse) bsCollapse.hide();
        }
      });
    });
  }

  // 3. Category Multi-Select Dropdown Handler
  initMultiSelect('categoryDropdownBtn', 'categoryDropdownMenu', 'selectedCategoryList', 'Select Category');

  // 4. Interest Multi-Select Dropdown Handler
  initMultiSelect('interestDropdownBtn', 'interestDropdownMenu', 'selectedInterestList', 'Select Interest');

  function initMultiSelect(btnId, menuId, hiddenInputId, defaultText) {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    const hiddenInput = document.getElementById(hiddenInputId);
    if (!btn || !menu) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = menu.style.display === 'block';
      // Close other open multi-selects
      document.querySelectorAll('.popup_dropdown_main .dropdown-menu').forEach(m => m.style.display = 'none');
      menu.style.display = isVisible ? 'none' : 'block';
    });

    const checkboxes = menu.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => {
      cb.addEventListener('change', () => {
        const selected = Array.from(checkboxes)
          .filter(c => c.checked)
          .map(c => c.value);

        if (selected.length > 0) {
          btn.textContent = selected.join(', ');
        } else {
          btn.textContent = defaultText;
        }

        if (hiddenInput) {
          hiddenInput.value = selected.join(', ');
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!btn.contains(e.target) && !menu.contains(e.target)) {
        menu.style.display = 'none';
      }
    });
  }

  // 5. Form → Email delivery (Web3Forms, free, no backend needed)
  //    Every enquiry is emailed to the inbox linked to this access key
  //    (glassstudiowork@gmail.com). The key is public by design.
  const WEB3FORMS_ACCESS_KEY = 'b9360055-d504-4250-99d0-17868b2c274d';
  const FORM_ENDPOINT = 'https://api.web3forms.com/submit';

  async function sendFormToEmail(form, subject) {
    const data = Object.fromEntries(new FormData(form).entries());
    // Honeypot: bots fill hidden fields, humans don't
    if (data._honey) return true;
    delete data._honey;

    const payload = Object.assign({}, data, {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: subject + (data.name ? ' - ' + data.name : ''),
      from_name: 'GlassStudio Website',
      replyto: data.email || '',
      page: window.location.href,
      submitted_at: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    });

    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json().catch(() => ({}));
    return res.ok && String(json.success) === 'true';
  }

  // Adds a hidden anti-spam honeypot field to a form
  function addHoneypot(form) {
    if (form.querySelector('[name="_honey"]')) return;
    const hp = document.createElement('input');
    hp.type = 'text';
    hp.name = '_honey';
    hp.tabIndex = -1;
    hp.autocomplete = 'off';
    hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0;';
    form.appendChild(hp);
  }

  function setBtnText(btn, text) {
    if (btn.tagName === 'INPUT') btn.value = text; else btn.textContent = text;
  }

  // Quote Inquiry Form (popup)
  const quoteForm = document.getElementById('quoteForm');
  const quoteSuccessAlert = document.getElementById('quoteSuccessAlert');
  const quoteErrorAlert = document.getElementById('quoteErrorAlert');

  if (quoteForm) {
    addHoneypot(quoteForm);
    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = quoteForm.querySelector('input[type="submit"], button[type="submit"]');
      const originalText = submitBtn.value || submitBtn.textContent;
      submitBtn.disabled = true;
      setBtnText(submitBtn, 'Submitting...');
      if (quoteSuccessAlert) quoteSuccessAlert.classList.add('d-none');
      if (quoteErrorAlert) quoteErrorAlert.classList.add('d-none');

      let ok = false;
      try { ok = await sendFormToEmail(quoteForm, 'New Quote Request - GlassStudio Website'); } catch { ok = false; }

      submitBtn.disabled = false;
      setBtnText(submitBtn, originalText);

      if (ok) {
        if (quoteSuccessAlert) {
          quoteSuccessAlert.classList.remove('d-none');
          quoteSuccessAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        quoteForm.reset();
        quoteForm.querySelectorAll('input[type="hidden"]').forEach(h => { h.value = ''; });
        const catBtn = document.getElementById('categoryDropdownBtn');
        const intBtn = document.getElementById('interestDropdownBtn');
        if (catBtn) catBtn.textContent = 'Select Category';
        if (intBtn) intBtn.textContent = 'Select Interest';
      } else if (quoteErrorAlert) {
        quoteErrorAlert.classList.remove('d-none');
        quoteErrorAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // 6. Contact Page Form (if present)
  const contactPageForm = document.getElementById('contactPageForm');
  const contactSuccessAlert = document.getElementById('contactSuccessAlert');
  const contactErrorAlert = document.getElementById('contactErrorAlert');
  if (contactPageForm) {
    addHoneypot(contactPageForm);
    contactPageForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = contactPageForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending Message...';
      if (contactSuccessAlert) contactSuccessAlert.classList.add('d-none');
      if (contactErrorAlert) contactErrorAlert.classList.add('d-none');

      let ok = false;
      try { ok = await sendFormToEmail(contactPageForm, 'New Contact Enquiry - GlassStudio Website'); } catch { ok = false; }

      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
      if (ok) {
        if (contactSuccessAlert) contactSuccessAlert.classList.remove('d-none');
        contactPageForm.reset();
      } else if (contactErrorAlert) {
        contactErrorAlert.classList.remove('d-none');
      }
    });
  }

  // 7. Product Detail Quick Modal Triggers
  // Detailed info per product (keys match the titles used in the showcase grid)
  const PRODUCT_INFO = {
    'TELESCOPIC SLIDING': {
      badge: 'Doors',
      desc: 'Telescopic sliding doors use two to four glass panels that move together and stack neatly to one side, giving you a much wider opening than a normal slider. A slim aluminium frame keeps the look light and modern.',
      specs: ['2, 3 or 4 synchronised sliding panels', 'Slim aluminium frame in black, champagne or bronze', 'Toughened clear, tinted, frosted or fluted glass', 'Smooth soft-close rollers on a low-profile track'],
      ideal: 'Kitchens, living-dining dividers, balconies, study rooms'
    },
    'GLASS RAILING': {
      badge: 'Railings',
      desc: 'Frameless glass railings give balconies, terraces and staircases an uninterrupted view while staying safe. Glass panels are fixed in an aluminium base channel or on stainless-steel spigots, with an optional top handrail.',
      specs: ['12mm toughened or 13.52mm toughened-laminated glass', 'Aluminium U-channel or SS 304/316 spigot fixing', 'Optional SS or aluminium top handrail', 'Custom heights to suit site and safety needs'],
      ideal: 'Balconies, terraces, staircases, mezzanines, pool decks'
    },
    'OFFICE PARTITION': {
      badge: 'Partitions',
      desc: 'Glass office partitions create cabins, meeting rooms and workstations without blocking natural light. Choose frameless or slim-frame systems, with frosted film or acoustic glass where privacy matters.',
      specs: ['10mm or 12mm toughened glass', 'Frameless or slim aluminium frame systems', 'Frosted, printed or branded privacy films', 'Single or double-glazed acoustic options'],
      ideal: 'Manager cabins, conference rooms, reception areas, co-working spaces'
    },
    'DOOR AND PARTITION': {
      badge: 'Doors',
      desc: 'Slim-profile sliding doors paired with fixed glass panels divide a space cleanly while keeping it open and bright. The narrow black frame lines give a sharp, architectural look.',
      specs: ['Slim aluminium profiles in matte black and other finishes', 'Clear, tinted or fluted toughened glass', 'Top-hung or bottom-track sliding options', 'Fixed side panels made to your opening'],
      ideal: 'Living room dividers, home offices, office receptions, walk-in closets'
    },
    'WARDROBE SLIDING': {
      badge: 'Wardrobes',
      desc: 'Glass wardrobe shutters turn storage into a design feature. Choose lacquered colours, tinted glass, mirrors or custom printed designs, mounted in slim aluminium frames with smooth sliding gear.',
      specs: ['Lacquered, tinted, mirror, fluted or printed glass', 'Slim aluminium frame and handle profiles', 'Soft-close sliding mechanism', 'Optional LED profile lighting'],
      ideal: 'Bedrooms, walk-in wardrobes, TV units, storage walls'
    },
    'BEND GLASS': {
      badge: 'Partitions',
      desc: 'Bent (curved) glass is heated and formed to a set radius, then toughened or laminated for strength. It lets partitions, corners and railings follow curves for a softer, premium look.',
      specs: ['Curved to your required radius', 'Toughened or laminated for safety', 'Clear, tinted or frosted finishes', 'Matching curved profiles and fittings'],
      ideal: 'Rounded cabins, office corridors, showrooms, curved stair railings'
    },
    'ALUMINIUM SYSTEM WINDOW': {
      badge: 'Windows',
      desc: 'Aluminium system windows and sliding doors offer large glass areas with very slim frames. Multi-point locks and good seals keep out dust and rain, and double-glazed (DGU) glass improves heat and noise insulation.',
      specs: ['Slim, strong aluminium profiles', 'Sliding, lift-and-slide, casement or fixed', 'Single glass or DGU (double-glazed) units', 'Powder-coated or anodised finishes'],
      ideal: 'Villas, balconies, living rooms, garden-facing walls'
    },
    'ALUMINIUM PARTITION': {
      badge: 'Partitions',
      desc: 'Grid-style aluminium partitions with glass give an industrial "black frame" look that is very popular in modern homes, cafés and offices. Doors can be swing or sliding.',
      specs: ['Black or custom powder-coated aluminium grid', 'Clear, fluted, frosted or tinted glass', 'Swing or sliding door options', 'Made to exact floor-to-ceiling sizes'],
      ideal: 'Kitchen-dining dividers, home offices, cafés, studio apartments'
    },
    'POOJA DOOR': {
      badge: 'Doors',
      desc: 'Glass pooja doors keep your mandir visible and light-filled while adding privacy and a premium finish. Fluted, frosted or etched glass pairs beautifully with champagne-gold or bronze frames.',
      specs: ['Fluted, frosted, etched or tinted glass', 'Champagne gold, bronze or black aluminium frames', 'Swing or sliding, with optional arch top', 'Decorative handles and bells-friendly designs'],
      ideal: 'Pooja rooms, mandir units, prayer corners'
    },
    'PROFILE': {
      badge: 'Profiles',
      desc: 'Aluminium glass profiles are the slim frames used to build glass shutters for wardrobes, kitchens, crockery units and partitions. They come with integrated handles and premium finishes.',
      specs: ['Black, champagne, bronze, rose gold and gold finishes', 'Integrated or concealed handle options', 'Holds fluted, tinted, frosted or lacquered glass', 'For hinged and sliding shutters'],
      ideal: 'Wardrobe shutters, kitchen cabinets, crockery units, TV units'
    },
    'OFFICE DOOR': {
      badge: 'Doors',
      desc: 'Frameless toughened glass doors give office entrances and cabins a clean, professional look. Hydraulic floor springs or patch hinges allow smooth, controlled opening, and frosted or etched designs add branding and privacy.',
      specs: ['10mm or 12mm toughened glass', 'Patch fittings with hydraulic floor spring', 'D-handles, pull handles and floor locks', 'Frosted, etched or branded film designs'],
      ideal: 'Office entrances, cabins, conference rooms, showrooms'
    },
    'UPVC WINDOWS': {
      badge: 'Windows',
      desc: 'UPVC windows are low-maintenance, weather-resistant and do not rust or need painting. Multi-chamber profiles and rubber gaskets seal out dust, rain and road noise.',
      specs: ['Casement, sliding, tilt-and-turn or fixed', 'Multi-chamber, UV-stabilised UPVC profiles', 'Single glass or DGU for better insulation', 'Optional mosquito mesh and grills'],
      ideal: 'Apartments, villas, road-facing bedrooms, offices'
    },
    'SHOWER CUBICLE': {
      badge: 'Bathrooms',
      desc: 'Frameless shower cubicles keep the bathroom dry and open-looking. Toughened glass with water-resistant seals and quality hinges or sliding rollers is made to fit your exact bathroom layout.',
      specs: ['8mm or 10mm toughened glass', 'Hinged, sliding or fixed walk-in panels', 'Magnetic and water-deflector seals', 'Chrome, matte black, gold or brushed hardware'],
      ideal: 'Master bathrooms, villas, hotels, service apartments'
    },
    'DECORATIVE MIRROR': {
      badge: 'Mirrors',
      desc: 'Decorative mirrors and bevelled mirror panels make rooms feel larger and brighter. We cut, bevel and install mirrors to your design.',
      specs: ['Bevelled, tinted or antique mirror options', 'Custom shapes and diamond patterns', 'Polished edges and safe fixing', 'LED-backlit mirrors available'],
      ideal: 'Living rooms, dining walls, bathrooms, gyms, salons'
    },
    'GLASS PARTITION': {
      badge: 'Partitions',
      desc: 'Made-to-measure glass partitions for offices, living rooms, kitchens and commercial interiors across Hyderabad. Available in frameless toughened glass or slim black aluminium grid frames.',
      specs: ['10mm / 12mm toughened or acoustic double-glazed glass', 'Clear, fluted (reeded), frosted or tinted finishes', 'Slim black, bronze or silver aluminium profiles', 'Swing, hydraulic patch, sliding & telescopic door options'],
      ideal: 'Offices, meeting cabins, living-dining dividers, kitchens, studios'
    },
    'ALUMINUM OFFICE PARTITIONS': {
      badge: 'Partitions',
      desc: 'Slim-profile aluminium office partitions engineered for corporate cabins, conference rooms, and workspaces across Hyderabad. Combines sturdy anodised or powder-coated frames with 10mm/12mm toughened glass.',
      specs: ['Slim matte black, silver or bronze aluminium frames', '10mm / 12mm clear, frosted or fluted toughened glass', 'Acoustic perimeter seals for quiet meeting cabins', 'Matching swing, hydraulic patch or sliding doors'],
      ideal: 'Corporate offices, manager cabins, boardrooms, coworking spaces'
    },
    'LED BATHROOM MIRROR': {
      badge: 'Mirrors',
      desc: 'Custom-sized backlit and front-lit LED bathroom mirrors crafted with 5mm moisture-resistant copper-free glass, touch dimming and optional anti-fog demisters.',
      specs: ['Backlit halo glow or front-lit frosted border', '3-colour touch switch (warm 3000K, natural 4000K, cool 6000K)', 'Rectangle, round, oval, capsule & arch custom shapes', 'Optional anti-fog demister & slim aluminium framing'],
      ideal: 'Master bathrooms, powder rooms, vanities, salons, hotels'
    },
    'BLACK GRID BOARDROOM PARTITION': {
      badge: 'Partitions',
      desc: 'Architectural matte black aluminium grid partition built for conference rooms and executive suites. Combines wide daylight visibility with clean acoustic separation.',
      specs: ['Slim matte black powder-coated aluminium frame', '10mm or 12mm clear toughened safety glass', 'Integrated hinged glass door with heavy-duty closer', 'Optional acoustic drop seals & privacy film bands'],
      ideal: 'Boardrooms, corporate meeting halls, design studios'
    },
    'CORPORATE CONFERENCE PARTITION': {
      badge: 'Partitions',
      desc: 'Floor-to-ceiling frameless toughened glass wall keeping open-plan offices bright while creating quiet meeting rooms with minimal visual hardware.',
      specs: ['10mm / 12mm Saint-Gobain or AIS toughened glass', 'Concealed top & bottom slim aluminium U-channels', 'Silicone crystal-clear vertical butt joints', 'Hydraulic floor spring or patch-fitted glass door'],
      ideal: 'IT offices in HITEC City, Gachibowli, Financial District'
    },
    'ACOUSTIC OFFICE CABIN WALL': {
      badge: 'Partitions',
      desc: 'Full-height acoustic office cabin glazing engineered to cut hallway noise while maintaining an open, connected workplace across executive bays.',
      specs: ['Single 12mm toughened or double-glazed acoustic glass', 'Up to 42 dB sound attenuation with perimeter gaskets', 'Compatible with integrated Venetian blinds or films', 'Precision laser-measured on-site installation'],
      ideal: 'Executive cabins, HR rooms, corporate corridors'
    },
    'GRADIENT FROSTED PARTITION': {
      badge: 'Partitions',
      desc: 'Modern corner office and studio partition pairing slim black frames with custom gradient striped frosted glass for stylish privacy at eye level.',
      specs: ['10mm toughened glass with gradient architectural frosting', 'Slim matte black aluminium perimeter & corner post', 'Matching pull-handle sliding or swing glass door', 'Custom stripe density and pattern options'],
      ideal: 'Studios, consultation rooms, designer offices, clinics'
    },
    'FLUTED LIVING SLIDING PARTITION': {
      badge: 'Partitions',
      desc: 'Synchronised top-hung fluted glass sliding partition that separates living and dining areas or kitchens without cluttering the floor with tracks.',
      specs: ['Reeded fluted toughened glass for diffused privacy', 'Zero-floor-rail top-hung soft-close sliding track', 'Slim black anodised aluminium grid mullions', 'Customised to full ceiling height and wall width'],
      ideal: 'Living-dining dividers, open kitchens, luxury apartments'
    },
    'FLUTED & RATTAN GRID SLIDER': {
      badge: 'Partitions',
      desc: 'Bespoke luxury sliding room divider blending vertical fluted glass panels with warm woven rattan cane insets inside a matte black geometric frame.',
      specs: ['Custom geometric black aluminium grid layout', 'Fluted toughened glass paired with cane mesh panels', 'Smooth pocket or wall-mounted sliding mechanism', 'Hand-finished corner joints and concealed handles'],
      ideal: 'Bungalows, villas, boutique studios, luxury living spaces'
    },
    'BLACK GRID KITCHEN PARTITION': {
      badge: 'Partitions',
      desc: 'Clear toughened glass partition in a slim matte black grid frame that locks in kitchen cooking aromas and AC cooling while keeping sightlines open.',
      specs: ['8mm or 10mm clear toughened safety glass', 'Easy-clean powder-coated black aluminium profiles', 'L-shaped or straight counter-to-ceiling installation', 'Matching hinged or sliding kitchen entry door'],
      ideal: 'Dry/wet kitchen dividers, studio apartments, cafés'
    },
    'STUDIO OFFICE GRID PARTITION': {
      badge: 'Partitions',
      desc: 'Architectural grid-style clear glass cabin dividing creative studios, home offices or showroom lounges with classic industrial elegance.',
      specs: ['Slim black architectural mullions & transoms', 'Clear, tinted or fluted toughened glass infill', 'Swing door with mortise lock & architectural lever', 'Made-to-measure fabrication in 5–7 working days'],
      ideal: 'Architect offices, boutique studios, home study rooms'
    },
    'GOLD PVD LIVING ROOM DIVIDER': {
      badge: 'Partitions',
      desc: 'Statement luxury living-foyer partition combining brushed gold PVD vertical fins with a circular tinted mirror centerpiece.',
      specs: ['SS 304 gold PVD mirror/hairline vertical frame', 'Integrated circular designer mirror accent', 'Floor-to-ceiling concealed anchor fixing', 'Custom patterns and champagne/rose-gold finishes'],
      ideal: 'Living room foyers, villa entrances, luxury apartments'
    },
    'GOLD ARCH DECORATIVE PARTITION': {
      badge: 'Partitions',
      desc: 'Sculptural champagne-gold metal and fluted glass screen featuring curved arches and built-in display shelves for upscale residential interiors.',
      specs: ['Champagne-gold PVD coated structural metal frame', 'Reeded fluted glass panels for subtle light play', 'Integrated backlit or solid display ledges', 'Custom width & height built to interior drawings'],
      ideal: 'Drawing rooms, dining partitions, hotel lobbies'
    },
    'HERITAGE ART & FLUTED PARTITION': {
      badge: 'Partitions',
      desc: 'Artisanal capsule-shaped partition combining clear fluted glass panels with custom-printed heritage artwork and woven cane roundels in gold frames.',
      specs: ['Oval/capsule gold aluminium perimeter framing', 'Fluted toughened glass + custom digital-printed glass/panel', 'Ceiling-to-floor vertical rod anchoring', 'Ideal blend of traditional Indian art & modern glazing'],
      ideal: 'Pooja entrances, luxury foyers, heritage-modern homes'
    },
    'BRONZE TEXTURED GLASS SCREEN': {
      badge: 'Partitions',
      desc: 'Warm bronze-framed decorative glass partition featuring geometric cross-textured privacy glass that glows softly under ambient lighting.',
      specs: ['Textured/acid-etched decorative safety glass', 'Anodised bronze slim aluminium framing', 'High visual privacy with warm light transmission', 'Available as fixed panels, hinged doors or sliders'],
      ideal: 'Dining dividers, dressing rooms, spa & salon cabins'
    },
    'CUSTOM SITE PARTITION FITTING': {
      badge: 'Partitions',
      desc: 'End-to-end measurement, fabrication and clean on-site fitting of commercial glass partitions by GlassStudio’s in-house installation crew.',
      specs: ['Laser-levelled floor, wall & ceiling track alignment', 'Certified 10mm / 12mm toughened safety panels', 'Coordinated scheduling with civil & MEP teams', 'Neat silicone finishing and final cleaning before handover'],
      ideal: 'Commercial office fit-outs, new floors, coworking hubs'
    },
    'DOUBLE-VANITY LED MIRROR': {
      badge: 'Mirrors',
      desc: 'Extra-wide LED bathroom mirror tailored for double-basin master bathrooms, featuring dual backlit + front-lit illumination and triple touch buttons.',
      specs: ['5mm Saint-Gobain / Modiguard copper-free mirror', 'Dual front frosted LED strip + warm perimeter backlight', 'Touch dimmer, 3-colour CCT switch & anti-fog button', 'Custom widths up to 7–8 ft with concealed wall cleat'],
      ideal: 'Master bathroom double vanities, luxury villas, hotels'
    },
    'OVAL DUAL-LIT LED MIRROR': {
      badge: 'Mirrors',
      desc: 'Designer oval LED bathroom mirror combining a warm backlit halo with a crisp front-lit LED ring, ideal for marble and stone vanity walls.',
      specs: ['CNC-cut oval 5mm moisture-resistant mirror', '3-colour CCT (3000K / 4000K / 6000K) touch control', 'Optional anti-fog demister pad behind mirror centre', 'IP-rated sealed LED strip & concealed driver'],
      ideal: 'Master bathrooms, powder rooms, boutique hotels'
    },
    'CAPSULE TOUCH LED MIRROR': {
      badge: 'Mirrors',
      desc: 'Sleek capsule-shaped LED bathroom mirror with slim champagne-gold border, capacitive touch controls and soft halo illumination.',
      specs: ['Slim gold or black anodised aluminium edge trim', 'Touch on/off and stepless brightness dimming', '5mm anti-blackening mirror glass for wet zones', 'Custom heights and widths made to vanity layout'],
      ideal: 'Fluted-tile bathrooms, powder rooms, dressing vanities'
    },
    'RECTANGLE BACKLIT LED MIRROR': {
      badge: 'Mirrors',
      desc: 'Classic tall rectangular vanity mirror combining ambient wall-wash backlighting with a bright inner front-lit rectangle for shadow-free grooming.',
      specs: ['Custom-cut rectangular size to match basin counter', 'Warm ambient backlight + crisp front task LED', 'Wall-switch or touch-sensor control options', 'Concealed rear Z-cleat mounting for flush look'],
      ideal: 'Modern apartments, villas, hotel suites, salons'
    },
    'SMART CLOCK LED MIRROR': {
      badge: 'Mirrors',
      desc: 'Feature-rich capsule LED bathroom mirror with integrated digital clock/temperature readout, touch dimmer and defogger for everyday convenience.',
      specs: ['Integrated digital time & temperature display', 'Perimeter frosted front-lit LED illumination', 'Touch buttons for light colour, dimming & anti-fog', 'Moisture-sealed power unit safe for bathroom humidity'],
      ideal: 'Master bathrooms, smart homes, dressing corners'
    },
    'GRID BEVELLED MIRROR WALL': {
      badge: 'Mirrors',
      desc: 'Architectural grid mirror feature wall crafted with individually bevelled mirror tiles inside a rounded-corner matte black aluminium frame.',
      specs: ['Precision 12mm/15mm bevelled clear mirror panels', 'Matte black slim aluminium grid & curved corner frame', 'Instantly doubles natural light and room depth', 'Flush wall mounting with mirror-safe adhesive'],
      ideal: 'Dining walls, living rooms, foyers, luxury salons'
    },
    'SMOKED BRONZE LED WARDROBE': {
      badge: 'Wardrobes',
      desc: 'Floor-to-ceiling smoked bronze tinted glass sliding wardrobe shutters with integrated warm LED interior lighting and slim dark profiles.',
      specs: ['Toughened bronze tinted glass in slim black stiles', 'Smooth soft-close sliding track mechanism', 'Optional motion-sensor warm LED shelf strips', 'Concealed integrated profile handles'],
      ideal: 'Master bedrooms, walk-in closets, dressing suites'
    },
    'WALK-IN GREY GLASS WARDROBE': {
      badge: 'Wardrobes',
      desc: 'Minimalist grey-tinted glass sliding wardrobe doors offering sleek semi-transparency that showcases organised interiors without visual clutter.',
      specs: ['4mm / 5mm toughened grey-tinted glass shutters', 'Slim matte black anodised aluminium framing', 'Anti-jump bottom rollers & soft-close dampers', 'Custom floor-to-ceiling heights up to 9–10 ft'],
      ideal: 'Modern bedrooms, walk-in wardrobes, studio lofts'
    },
    'L-SHAPED TINTED WARDROBE': {
      badge: 'Wardrobes',
      desc: 'Corner L-shaped openable glass wardrobe system featuring hinged tinted bronze glass shutters, concealed European hinges and warm interior LED.',
      specs: ['Openable hinged slim-profile glass shutters', 'Soft-close European concealed hinges', 'Integrated vertical handle profiles in bronze/black', 'Matching glass drawer fronts and open display niches'],
      ideal: 'L-shaped dressing rooms, corner bedroom wardrobes'
    },
    'BRONZE & FROSTED WARDROBE': {
      badge: 'Wardrobes',
      desc: 'Multi-panel sliding wardrobe combining smoked bronze glass with frosted privacy panels to blend display storage with concealed sections.',
      specs: ['Mix of bronze tinted and frosted glass infills', 'Full-height slim aluminium perimeter frame', 'Synchronised quiet-glide roller hardware', 'Customisable shelf and hanging-zone backlighting'],
      ideal: 'Bedrooms, guest suites, bespoke closet fit-outs'
    },
    'FLUTED & PATTERNED WARDROBE': {
      badge: 'Wardrobes',
      desc: 'Designer glass wardrobe pairing vertical fluted glass shutters with a decorative textured glass centre panel and warm LED strip lighting.',
      specs: ['Fluted (reeded) + textured decorative glass options', 'Champagne, bronze or matte black aluminium profiles', 'Soft-close sliding or hinged shutter hardware', 'Fabricated to exact wardrobe carcass dimensions'],
      ideal: 'Luxury bedrooms, boutique dressing rooms'
    },
    'ETCHED MIRROR SLIDING WARDROBE': {
      badge: 'Wardrobes',
      desc: 'Sliding wardrobe doors crafted with custom sandblasted floral mirror glass, paired with a matching bevelled/etched wall mirror.',
      specs: ['Custom etched/frosted artwork on mirror glass', 'Smooth heavy-duty sliding wardrobe tracks', 'Brightens compact bedrooms while hiding clutter', 'Custom patterns tailored to your interior theme'],
      ideal: 'Master bedrooms, dressing corners, apartment fit-outs'
    },
    'ARCHITECTURAL GLASS SWATCHES': {
      badge: 'Glass Finishes',
      desc: 'Complete palette of transparent, translucent frosted, lacquered opaque, tinted mirror and embossed fluted glass finishes available at GlassStudio.',
      specs: ['Clear, low-iron extra-clear, grey & bronze tinted glass', 'Lacquered back-painted glass in custom shades', 'Clear, bronze & antique mirror options', 'Fluted, reeded, grid & embossed architectural textures'],
      ideal: 'Wardrobes, kitchen shutters, wall panelling, partitions'
    },
    'TOP-RAIL BALCONY GLASS RAILING': {
      badge: 'Railings',
      desc: 'High-rise balcony railing system combining 12mm toughened safety glass with a sleek brushed stainless-steel top handrail for extra rigidity.',
      specs: ['12mm toughened or 13.52mm PVB laminated glass', 'Brushed SS 304 / SS 316 slotted top handrail', 'Heavy-duty aluminium U-channel or spigot base', 'Engineered for high-rise wind loads'],
      ideal: 'High-rise apartment balconies, terraces, decks'
    },
    'APARTMENT GLASS BALUSTRADES': {
      badge: 'Railings',
      desc: 'Continuous bottom-channel frameless balcony glass railings supplying uniform safety and modern facade elegance across multi-floor projects.',
      specs: ['Continuous heavy extruded aluminium base shoe', '12mm clear or tinted toughened safety glass', 'Weatherproof EPDM gaskets & neat cladding cover', 'Phased project supply for builders & gated towers'],
      ideal: 'Residential towers, gated communities, commercial decks'
    },
    'CLEAR TERRACE GLASS RAILINGS': {
      badge: 'Railings',
      desc: 'Ultra-clean frameless glass railings for villas and terraces that preserve panoramic views with polished glass edges and minimal hardware.',
      specs: ['12mm / 15mm toughened or laminated safety glass', 'CNC-polished top edges (with or without handrail)', 'Core-drilled or surface-mounted SS 316 spigots', 'Zero rust and low maintenance outdoors'],
      ideal: 'Villa terraces, duplex balconies, poolside decks'
    },
    'MULTI-FLOOR BALCONY GLAZING': {
      badge: 'Railings',
      desc: 'Turnkey residential facade package covering balcony glass railings and sliding terrace doors installed to builder schedules.',
      specs: ['Coordinated balcony railing + sliding door glazing', 'High wind-load certified toughened/laminated glass', 'Dark charcoal, silver or anodised profile finishes', 'Bulk project pricing for builders across Hyderabad'],
      ideal: 'Apartment developments, commercial-residential towers'
    },
    'STRUCTURAL CURTAIN GLASS FACADE': {
      badge: 'Facades',
      desc: 'Multi-storey commercial structural curtain wall glazing using solar-control reflective DGU glass for thermal comfort and modern elevation.',
      specs: ['Double-glazed (DGU) solar-control reflective glass', 'Heavy-duty structural aluminium mullion/transom grid', 'Weather-sealed silicone structural glazing joints', 'Reduces indoor heat gain & HVAC load'],
      ideal: 'Corporate buildings, tech parks, commercial complexes'
    },
    'SHOWROOM ELEVATION & CANOPY': {
      badge: 'Facades',
      desc: 'Double-height commercial showroom glass facade paired with an ACP/glass entrance canopy and frameless staircase approach railings.',
      specs: ['12mm toughened / DGU structural facade glazing', 'Spider or heavy mullion glass elevation systems', 'Frameless toughened glass entrance ramp railings', 'High-visibility retail and corporate storefronts'],
      ideal: 'Showrooms, corporate offices, commercial plazas'
    },
    'FLUTED BATHROOM ENTRY DOORS': {
      badge: 'Shower & Fluted',
      desc: 'Double fluted glass pivot doors in slim matte black aluminium framing that bring warm diffused light into modern bathrooms.',
      specs: ['10mm reeded fluted toughened safety glass', 'Slim matte black anodised aluminium stiles', 'Concealed top & bottom pivot hinges', 'Moisture-safe gaskets and minimal handles'],
      ideal: 'Master bathroom entries, powder rooms, spa suites'
    },
    'FULL-WALL FLUTED BATH PARTITION': {
      badge: 'Shower & Fluted',
      desc: 'Floor-to-ceiling reeded glass partition with integrated swing door separating bedroom and freestanding bathtub zones.',
      specs: ['Full-height fluted toughened glass panels', 'Slim black aluminium perimeter & door frame', 'Privacy-preserving vertical rib texture', 'Custom-measured for ensuite layouts'],
      ideal: 'Master suites, luxury apartments, boutique hotels'
    },
    'CURVED GOLD FLUTED SHOWER': {
      badge: 'Shower & Fluted',
      desc: 'Arched brushed-gold fluted glass privacy screen paired with a walk-in fluted shower enclosure for luxury marble bathrooms.',
      specs: ['Custom curved-top brushed-gold aluminium frame', '8mm / 10mm fluted toughened safety glass', 'Anti-limescale easy-clean glass option', 'Matched gold support bar and fittings'],
      ideal: 'Luxury villas, duplex bathrooms, designer suites'
    },
    'ARCHED FLUTED WALK-IN SHOWER': {
      badge: 'Shower & Fluted',
      desc: 'Minimalist arched-top fluted toughened glass walk-in shower screen that adds soft architectural curves to bright bathrooms.',
      specs: ['CNC-cut arched fluted toughened glass', 'Slim champagne or chrome perimeter channel', 'Open walk-in splash protection', 'Custom width and arch radius'],
      ideal: 'Modern bathrooms, villas, boutique hotels'
    },
    'CHAMPAGNE GOLD FLUTED SHOWER': {
      badge: 'Shower & Fluted',
      desc: 'Frameless fluted toughened glass shower cubicle with brushed brass hinges and pull handle for warm, understated luxury.',
      specs: ['10mm fluted toughened safety glass', 'Solid brass / SS 304 brushed gold hinges', 'Water-deflector magnetic bottom & wall seals', 'Custom hinged door + fixed inline panel'],
      ideal: 'Master bathrooms, villas, luxury renovations'
    },
    'BLACK FRAME FLUTED ENSUITE': {
      badge: 'Shower & Fluted',
      desc: 'Matte black slim-profile fluted glass partition separating the master bedroom from the ensuite bathtub and dressing area.',
      specs: ['Slim black powder-coated aluminium framing', 'Vertical fluted toughened glass panels', 'Maximises daylight while keeping privacy', 'Custom-fitted floor-to-ceiling'],
      ideal: 'Master bedrooms, ensuite bathrooms, dressing zones'
    },
    'GOLD BI-FOLD FLUTED SHOWER': {
      badge: 'Shower & Fluted',
      desc: 'Space-saving bi-fold fluted glass shower door in satin champagne-gold aluminium frame, ideal for compact or designer bathrooms.',
      specs: ['Smooth folding bi-fold hinge mechanism', 'Satin champagne-gold slim aluminium frame', 'Fluted toughened safety glass', 'Maximises entry clearance in tight spaces'],
      ideal: 'Compact luxury bathrooms, guest baths, apartments'
    },
    'BLACK GRID FLUTED BATH SLIDER': {
      badge: 'Shower & Fluted',
      desc: 'Slim black aluminium grid sliding door with vertical fluted glass for vanity and bathroom entries without door-swing clearance.',
      specs: ['Top-hung soft-close sliding track', 'Matte black aluminium grid mullions', 'Fluted toughened glass for diffused privacy', 'Zero bottom floor track trip hazard'],
      ideal: 'Vanity entries, ensuite bathrooms, dressing rooms'
    },
    'ANGLED FLUTED BATH ENCLOSURE': {
      badge: 'Shower & Fluted',
      desc: 'Faceted multi-panel black grid fluted glass enclosure wrapping a freestanding bathtub or spa corner.',
      specs: ['Custom angled multi-panel aluminium grid', 'Fluted toughened safety glass', 'Integrated hinged access door', 'Tailored to curved or corner bath layouts'],
      ideal: 'Luxury villa spa baths, penthouses, boutique hotels'
    },
    'BRONZE FLUTED SHOWER & VANITY': {
      badge: 'Shower & Fluted',
      desc: 'Tinted bronze fluted glass doors and shower enclosure paired with warm bronze profiles for moody, contemporary bathrooms.',
      specs: ['Bronze-tinted fluted toughened glass', 'Anodised bronze slim aluminium frames', 'Coordinated shower & vanity partition', 'Moisture-resistant hardware & seals'],
      ideal: 'Contemporary master baths, villas, hotels'
    },
    'SLIDING FLUTED SHOWER CUBICLE': {
      badge: 'Shower & Fluted',
      desc: 'Wall-to-wall black-framed sliding fluted glass shower enclosure with horizontal towel bar handle.',
      specs: ['10mm fluted toughened glass', 'Smooth stainless-steel top roller track', 'Matte black perimeter & horizontal pull bar', 'Anti-leak bottom threshold & seals'],
      ideal: 'Modern apartments, master bathrooms, guest baths'
    },
    'FLUTED WARDROBE & BATH DOOR': {
      badge: 'Shower & Fluted',
      desc: 'Fluted glass sliding doors in matte black grid frames connecting walk-in wardrobes and luxury ensuite bathrooms.',
      specs: ['Synchronised fluted glass sliding panels', 'Slim matte black aluminium framing', 'Coordinated with wardrobe & vanity finishes', 'Custom ceiling-height fabrication'],
      ideal: 'Walk-in closets, ensuite bathrooms, luxury suites'
    },
    'DARK MARBLE FLUTED SHOWER': {
      badge: 'Shower & Fluted',
      desc: 'Fixed matte black fluted glass shower screen complementing dark veined marble walls and matte black fixtures.',
      specs: ['10mm fluted toughened safety glass', 'Matte black slim U-channel wall & floor fixing', 'Open walk-in wet-zone splash guard', 'Easy-clean hydrophobic coating option'],
      ideal: 'Dark-stone bathrooms, modern villas, penthouses'
    },
    'LAMINATED GLASS WORKS': {
      badge: 'Glass Work',
      desc: 'PVB laminated safety glass engineered for high-rise balcony railings, skylights, acoustic office cabins, and commercial facades across Hyderabad.',
      specs: ['11.52mm / 13.52mm toughened PVB laminated glass', 'Holds together safely even if impacted', 'Superior UV & acoustic sound reduction', 'Clear, frosted, tinted & fabric-interlayer options'],
      ideal: 'Balcony railings, skylights, acoustic cabins, facades'
    },
    'GLASS DOOR INSTALLATION': {
      badge: 'Doors',
      desc: 'End-to-end measurement, fabrication, and installation of frameless patch-fitted, sliding, telescopic, and swing glass doors for homes and offices.',
      specs: ['10mm / 12mm ISI-marked toughened safety glass', 'Dorma / Ozone / Hafele hydraulic floor springs & rollers', 'Matte black, brass, chrome & bronze hardware', '24–48 hr site measurement across Hyderabad'],
      ideal: 'Office entrances, living rooms, balconies, showrooms'
    },
    'SHOWER GLASS ENCLOSURE': {
      badge: 'Shower & Fluted',
      desc: 'Custom-made frameless and semi-frameless shower glass enclosures built to keep bathrooms dry, bright, and easy to clean.',
      specs: ['8mm / 10mm clear, frosted or fluted toughened glass', 'SS 304 / solid brass rustproof hinges & handles', 'Anti-leak magnetic & water-deflector seals', 'Corner, L-shaped, sliding & walk-in layouts'],
      ideal: 'Master bathrooms, villas, apartments, hotels'
    },
    'STOREFRONT GLASS WORKS': {
      badge: 'Facades',
      desc: 'High-visibility 12mm toughened retail storefront glass, showroom entrances, and spider glazing systems installed across Hyderabad.',
      specs: ['12mm clear or low-iron extra-clear toughened glass', 'Patch-fitted double/single entrance doors with floor locks', 'Heavy-duty top & bottom aluminium channels', 'Fast turnaround for retail & showroom fit-outs'],
      ideal: 'Retail showrooms, cafés, clinics, commercial plazas'
    },
    'OPENABLE BATHROOM PARTITION': {
      badge: 'Shower & Fluted',
      desc: '10mm toughened hinged bathroom glass door with SS 304 hardware and magnetic seals to keep wet and dry zones separate.',
      specs: ['10mm Saint-Gobain / AIS toughened glass', 'SS 304 rustproof hydraulic/pivot hinges', 'Anti-leak magnetic & water-deflector seals', 'Custom-measured for Hyderabad bathrooms'],
      ideal: 'Master bathrooms, apartments, villas'
    },
    'CLEAR VISTA BATHROOM PARTITION': {
      badge: 'Shower & Fluted',
      desc: 'Crystal-clear frameless shower enclosure engineered for bright, spacious bathrooms with minimal visual hardware.',
      specs: ['10mm clear or low-iron extra-clear glass', 'Concealed wall clamps & sleek support bar', 'Optional nano anti-limescale coating', 'Precision laser site measurement'],
      ideal: 'Modern apartments, luxury villas, hotels'
    },
    'CORNER L-TYPE SHOWER PARTITION': {
      badge: 'Shower & Fluted',
      desc: '90-degree L-shaped frameless toughened glass corner shower cubicle maximising space in square or corner bathroom layouts.',
      specs: ['90-degree corner fixed + hinged glass panels', '10mm toughened safety glass', 'Brass / SS 304 corner clamps & hinges', 'Watertight magnetic corner closure'],
      ideal: 'Corner bathrooms, apartments, guest baths'
    },
    'FIXED GLASS SHOWER PARTITION': {
      badge: 'Shower & Fluted',
      desc: 'Minimal walk-in fixed toughened glass splash screen with slim wall U-channel for open-entry shower zones.',
      specs: ['10mm toughened safety glass panel', 'Slim chrome, matte black or gold U-channel', 'Optional stabiliser bar for wide panels', 'Zero moving parts, easy to clean'],
      ideal: 'Walk-in showers, compact bathrooms, villas'
    },
    'GOLDEN OPENABLE BATHROOM PARTITION': {
      badge: 'Shower & Fluted',
      desc: 'Luxury brushed-gold hardware openable shower partition with 10mm toughened glass for warm, upscale bathroom interiors.',
      specs: ['Brushed-gold PVD SS 304 hinges & handle', '10mm clear or frosted toughened glass', 'Matching gold support bar & floor threshold', 'Anti-leak magnetic door seal'],
      ideal: 'Luxury villas, duplexes, designer bathrooms'
    },
    'OPENABLE GLASS SHOWER PARTITION': {
      badge: 'Shower & Fluted',
      desc: 'Wall-to-wall hinged shower enclosure with inline fixed panel and anti-leak gaskets, custom-fitted to your bathroom.',
      specs: ['Hinged door + inline fixed panel', '8mm / 10mm toughened safety glass', 'Chrome, black or brass hardware options', '5–7 day fabrication & installation'],
      ideal: 'Alcove bathrooms, apartments, renovations'
    },
    'OPENABLE BATHROOM PARTITION HYDERABAD': {
      badge: 'Shower & Fluted',
      desc: 'Custom-measured swing shower door partition built for Hyderabad apartments & villas with durable rustproof fittings.',
      specs: ['10mm toughened safety glass', 'Smooth 90°/180° swing hinges', 'Water-deflector bottom sweep', '24–48 hr site visit across Hyderabad'],
      ideal: 'Apartments, villas, independent homes'
    },
    'SLIDING SHOWER GLASS PARTITION': {
      badge: 'Shower & Fluted',
      desc: 'Space-saving SS 304 top-track sliding shower door ideal for bathrooms where a hinged door swing is tight.',
      specs: ['10mm toughened safety glass', 'Smooth SS 304 top roller bar & quiet rollers', 'Anti-jump bottom guide & splash seals', 'Chrome or matte black track finish'],
      ideal: 'Compact bathrooms, master baths, hotels'
    },
    'FRAMELESS SHOWER CUBICLE HYDERABAD': {
      badge: 'Shower & Fluted',
      desc: 'Modern frameless toughened glass shower cubicle with clean architectural hardware and watertight seals.',
      specs: ['10mm toughened glass', 'SS 304 / solid brass hardware', 'Customised to exact tile-to-tile size', 'Clean silicone finishing'],
      ideal: 'Master bathrooms, villas, gated communities'
    },
    'GOLD-FRAMED FLUTED SHOWER': {
      badge: 'Shower & Fluted',
      desc: 'Slim brushed-gold perimeter framed fluted glass walk-in partition for bright, airy spa bathrooms.',
      specs: ['Brushed-gold slim aluminium perimeter frame', 'Vertical fluted toughened glass', 'Clean siliconed floor & wall mounting', 'Custom width and height'],
      ideal: 'Bright spa bathrooms, villas, luxury apartments'
    }
  };

  const detailModalElem = document.getElementById('productDetailModal');
  let detailModal = null;
  if (detailModalElem) {
    detailModal = bootstrap.Modal.getOrCreateInstance(detailModalElem);
  }
  let currentProductTitle = '';

  window.openProductDetail = function(title, imageSrc, descOrKey) {
    const titleElem = document.getElementById('modalProductTitle');
    const imgElem = document.getElementById('modalProductImage');
    const descElem = document.getElementById('modalProductDesc');
    const specsElem = document.getElementById('modalProductSpecs');
    const idealElem = document.getElementById('modalProductIdeal');
    const badgeElem = document.getElementById('modalProductBadge');
    const waBtn = document.getElementById('modalWhatsAppBtn');

    // Look up rich info by title, or by a product key passed as the 3rd argument
    const info = PRODUCT_INFO[String(title).toUpperCase()] || PRODUCT_INFO[descOrKey] || null;
    const plainDesc = (!info && descOrKey) ? descOrKey : null;
    currentProductTitle = title;

    if (titleElem) titleElem.textContent = title;
    if (imgElem) {
      imgElem.src = imageSrc;
      imgElem.alt = title + ' - GlassStudio Hyderabad';
    }
    if (descElem) {
      descElem.textContent = info ? info.desc : (plainDesc || `Premium custom-crafted ${title} manufactured to exact specifications by GlassStudio Hyderabad. Engineered with toughened safety glass and high-grade slim architectural fittings.`);
    }
    if (badgeElem) badgeElem.textContent = info ? info.badge.toUpperCase() : 'GLASSSTUDIO LUXURY SERIES';
    if (specsElem && info) {
      specsElem.innerHTML = '';
      info.specs.forEach(spec => {
        const li = document.createElement('li');
        li.innerHTML = '<i class="bi bi-check2-circle text-success me-2" aria-hidden="true"></i>';
        li.appendChild(document.createTextNode(spec));
        specsElem.appendChild(li);
      });
    }
    if (idealElem) {
      if (info && info.ideal) {
        idealElem.querySelector('span').textContent = info.ideal;
        idealElem.classList.remove('d-none');
      } else {
        idealElem.classList.add('d-none');
      }
    }
    if (waBtn) {
      waBtn.href = 'https://api.whatsapp.com/send?phone=+919266472817&text=' +
        encodeURIComponent('Hi GlassStudio, I want details and a quote for: ' + title);
    }

    if (detailModal) {
      detailModal.show();
    } else {
      // Fallback open quote modal
      const quoteModalElem = document.getElementById('homeQuoteModal');
      if (quoteModalElem) bootstrap.Modal.getOrCreateInstance(quoteModalElem).show();
    }
  };

  // "Enquire For This": close details, then open quote form pre-filled with the product
  const enquireBtn = document.getElementById('modalEnquireBtn');
  const quoteModalElem = document.getElementById('homeQuoteModal');
  if (enquireBtn && detailModalElem && quoteModalElem) {
    enquireBtn.addEventListener('click', () => {
      detailModalElem.addEventListener('hidden.bs.modal', () => {
        const msg = quoteModalElem.querySelector('textarea[name="message"]');
        if (msg && currentProductTitle && !msg.value) {
          msg.value = 'I am interested in: ' + currentProductTitle + '. ';
        }
        bootstrap.Modal.getOrCreateInstance(quoteModalElem).show();
      }, { once: true });
      detailModal.hide();
    });
  }

  // Whole showcase card is clickable (not just the hover button)
  document.querySelectorAll('.showcase-card[data-product]').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, a')) return; // the button handles itself
      window.openProductDetail(card.dataset.product, card.dataset.img);
    });
  });

  // Showcase category filters
  const filterBtns = document.querySelectorAll('.showcase-filter');
  const collectionItems = document.querySelectorAll('.collection-item');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      collectionItems.forEach(item => {
        const show = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('d-none', !show);
      });
    });
  });

  // 8. Auto-open Lead Modal on First Visit (desktop only: full-screen popups
  //    on phones hurt UX and Google's mobile ranking)
  let hasSeenModal = null;
  try { hasSeenModal = sessionStorage.getItem('glassstudio_modal_seen'); } catch { hasSeenModal = 'true'; }
  const isHomepage = window.location.pathname === '/' || window.location.pathname.endsWith('index.html');
  const isDesktop = window.matchMedia('(min-width: 992px)').matches;
  if (!hasSeenModal && quoteModalElem && isHomepage && isDesktop) {
    setTimeout(() => {
      // Don't interrupt if the visitor already has another modal open
      if (document.querySelector('.modal.show')) return;
      bootstrap.Modal.getOrCreateInstance(quoteModalElem).show();
      try { sessionStorage.setItem('glassstudio_modal_seen', 'true'); } catch { /* ignore */ }
    }, 6000);
  }

  // 9. LIVE INSTANT SEARCH ENGINE (Doors, Partitions, Glass Work, Shower, Railings, Locations)
  const SEARCH_DATABASE = [
    {
      title: "Sliding Glass Doors",
      keywords: "door dor sliding glass doors slim profile glass sliding patio door automatic sensor telescopic",
      category: "Doors",
      url: "/products.html",
      desc: "Heavy-duty smooth glide sliding glass doors with soft-close mechanisms & toughened safety glass."
    },
    {
      title: "Swing Glass Doors",
      keywords: "door dor swing door pivot door frameless door patch fitting hydraulic floor spring",
      category: "Doors",
      url: "/products.html",
      desc: "Architectural pivot and swing glass doors with precision hydraulic floor springs."
    },
    {
      title: "Sliding Folding Glass Doors",
      keywords: "door dor sliding folding bi-fold accordion glass partition balcony door",
      category: "Doors",
      url: "/products.html",
      desc: "Panoramic bi-fold multi-panel folding glass doors for balconies and patios."
    },
    {
      title: "Glide Doors & Telescopic Systems",
      keywords: "door dor glide door synchronized sliding telescopic soft close",
      category: "Doors",
      url: "/products.html",
      desc: "Synchronized dual-action glass glide doors engineered for maximum doorway clearance."
    },
    {
      title: "Flush Architectural Doors",
      keywords: "door dor flush door luxury door concealed frame minimal door",
      category: "Doors",
      url: "/products.html",
      desc: "Concealed frame flush doors merging seamlessly with glass and wall surfaces."
    },
    {
      title: "Project Gallery & Work Photos (32 Designs)",
      keywords: "project gallery photos work portfolio designs partition mirror wardrobe railing facade",
      category: "Gallery",
      url: "/projects/",
      desc: "Browse 32 real glass partition, LED bathroom mirror, wardrobe, railing and commercial facade designs."
    },
    {
      title: "Aluminum Office Partitions",
      keywords: "aluminum office partitions aluminium office partition slim profile cabin conference room hyderabad",
      category: "Partitions",
      url: "/aluminium-partition-hyderabad/",
      desc: "Slim-profile aluminium office cabins and meeting rooms with 10mm/12mm toughened glass."
    },
    {
      title: "Glass Partition in Hyderabad",
      keywords: "best glass partition in hyderabad partition office partition home partition living room kitchen divider frameless toughened gachibowli financial district hitec city residential",
      category: "Partitions",
      url: "/glass-partition-hyderabad/",
      desc: "Best frameless, acoustic, fluted & slim aluminium glass partitions for offices and residential homes in Hyderabad."
    },
    {
      title: "Office Glass Partitions",
      keywords: "partition partision pertition office partition cabin meeting room corporate soundproof acoustic frameless",
      category: "Partitions",
      url: "/office-glass-partition-hyderabad/",
      desc: "Acoustic soundproof office glass cabins and conference partitions in Hyderabad."
    },
    {
      title: "Acoustic Soundproof Glass Partitions",
      keywords: "partition acoustic soundproof double glass meeting room board room privacy dlf cybercity mindspace",
      category: "Partitions",
      url: "/office-glass-partition-hyderabad/",
      desc: "Certified acoustic sound-insulation glass walls for boardrooms and executive suites."
    },
    {
      title: "Aluminium Glass Partitions",
      keywords: "partition aluminium partition slim profile black frame partition grid partition",
      category: "Partitions",
      url: "/aluminium-partition-hyderabad/",
      desc: "Slim anodized black aluminum grid partitions with 10mm/12mm toughened glass."
    },
    {
      title: "Fluted & Frosted Privacy Partitions",
      keywords: "partition fluted glass frosted glass privacy screen reeded decorative glass pooja room living room",
      category: "Partitions",
      url: "/glass-partition-hyderabad/",
      desc: "Architectural fluted textured glass and frosted privacy partitions for homes and offices."
    },
    {
      title: "Laminated Glass Works Hyderabad",
      keywords: "laminated glass works pvb laminated safety glass acoustic railing skylight canopy hyderabad",
      category: "Glass Work",
      url: "/toughened-glass-hyderabad/",
      desc: "PVB laminated safety glass for balconies, skylights, acoustic cabins and commercial facades."
    },
    {
      title: "Toughened Safety Glass (10mm / 12mm)",
      keywords: "glass work gass work toughened glass tempered glass safety glass saint gobain ais cut to size",
      category: "Glass Work",
      url: "/toughened-glass-hyderabad/",
      desc: "Certified ISI-marked 8mm, 10mm, 12mm toughened safety glass fabrication and fitting."
    },
    {
      title: "Shop Front Commercial Glass",
      keywords: "glass work shop front glass showroom entrance spider glass facade retail",
      category: "Glass Work",
      url: "/shop-front-glass-hyderabad/",
      desc: "Large display shopfront glass, showroom entrances, and spider glazing systems."
    },
    {
      title: "Custom Glass Work Near Me (Hyderabad)",
      keywords: "professional glass solution solutions glass work near me custom glass work glash work gass shop repair table top shelves cut to size",
      category: "Glass Work",
      url: "/custom-glass-work-hyderabad/",
      desc: "Fast custom glass cutting, beveling, polishing, and on-site fitting across Hyderabad."
    },
    {
      title: "Frameless & Fluted Glass Shower Cubicles",
      keywords: "shower cubicle shower enclosure fluted glass shower reeded glass gold black bi-fold arched walk in bathroom glass partition 90 degree shower brass hardware",
      category: "Shower",
      url: "/shower-enclosure-hyderabad/",
      desc: "Luxury walk-in frameless & fluted glass shower cubicles with gold/black frames and magnetic seals."
    },
    {
      title: "LED Bathroom Mirror in Hyderabad",
      keywords: "led bathroom mirror led mirror backlit vanity mirror touch sensor anti fog round oval arch mirror hyderabad gachibowli financial district hitec city kokapet residency",
      category: "Mirrors",
      url: "/led-bathroom-mirror-hyderabad/",
      desc: "Custom-sized backlit & front-lit LED bathroom mirrors with touch switch, 3-colour light & anti-fog options."
    },
    {
      title: "Balcony & Staircase Glass Railings",
      keywords: "railing balcony glass railing stair railing toughened railing ss 316 spigot continuous channel",
      category: "Railings",
      url: "/balcony-glass-railing-hyderabad/",
      desc: "12mm toughened and laminated safety glass balustrades with SS 316 spigots and base shoes."
    },
    {
      title: "Sliding Glass Wardrobe Shutters",
      keywords: "wardrobe sliding glass wardrobe openable glass wardrobe tinted glass bronze glass lacquered glass",
      category: "Wardrobes",
      url: "/products.html",
      desc: "Slim profile sliding and openable glass wardrobe doors with tinted or fluted finishes."
    },
    {
      title: "UPVC & Aluminium Glazed Windows",
      keywords: "window windows upvc windows aluminium windows soundproof double glazed casement",
      category: "Windows",
      url: "/upvc-windows-hyderabad/",
      desc: "Energy-efficient acoustic UPVC and thermally broken aluminium window systems."
    },
    {
      title: "Telescopic Sliding Doors",
      keywords: "telescopic sliding door teliscope multi panel kitchen door synchronised slim profile",
      category: "Doors",
      url: "#collection-grid",
      product: "TELESCOPIC SLIDING",
      desc: "Multi-panel synchronised sliding doors that stack to one side for a wide opening."
    },
    {
      title: "Pooja Room Glass Doors",
      keywords: "pooja door puja door mandir door temple door fluted glass gold frame arch",
      category: "Doors",
      url: "#collection-grid",
      product: "POOJA DOOR",
      desc: "Fluted or frosted glass mandir doors with champagne-gold or bronze frames."
    },
    {
      title: "Bent / Curved Glass",
      keywords: "bend glass bent glass curved glass round partition curved railing radius",
      category: "Glass Work",
      url: "#collection-grid",
      product: "BEND GLASS",
      desc: "Heat-formed curved glass for rounded partitions, corners and railings."
    },
    {
      title: "Aluminium Glass Profiles",
      keywords: "profile aluminium profile glass shutter handle champagne gold black bronze kitchen wardrobe",
      category: "Wardrobes",
      url: "#collection-grid",
      product: "PROFILE",
      desc: "Slim aluminium profiles for glass wardrobe, kitchen and crockery shutters."
    },
    {
      title: "Aluminium System Windows",
      keywords: "aluminium system window window sliding window lift and slide slim window dgu",
      category: "Windows",
      url: "#collection-grid",
      product: "ALUMINIUM SYSTEM WINDOW",
      desc: "Slim-sightline aluminium sliding windows and doors with DGU options."
    },
    {
      title: "Glass Types Guide",
      keywords: "glass guide types of glass laminated frosted fluted tinted lacquered dgu reflective which glass",
      category: "Guide",
      url: "#glass-guide",
      desc: "Compare toughened, laminated, frosted, fluted, tinted, lacquered, DGU and curved glass."
    },
    {
      title: "Glass Thickness Guide",
      keywords: "thickness mm 5mm 8mm 10mm 12mm which thickness glass size guide",
      category: "Guide",
      url: "#thickness-guide",
      desc: "Recommended glass type and thickness for windows, showers, partitions, doors and railings."
    },
    {
      title: "Glass Work in Gachibowli",
      keywords: "best glass gachibowli dlf cybercity financial district near financial district nanakramguda telecom nagar waverock office partition gachibowli residency",
      category: "Locations",
      url: "/glass-work-gachibowli/",
      desc: "Office glass partitions, toughened doors, LED mirrors and shower cubicles in Gachibowli & Financial District."
    },
    {
      title: "Glass Work in & Near Financial District",
      keywords: "financial district near financial district nanakramguda waverock gachibowli residency apartment villa best glass partition",
      category: "Locations",
      url: "/glass-work-financial-district/",
      desc: "Corporate glass partitions and residential apartment/villa glazing in Financial District & Nanakramguda."
    },
    {
      title: "Residential, Apartment & Villa Glass Work (Mokila, Tellapur, Kollur, Kokapet & More)",
      keywords: "residency residential apartment villa gated community mokila tellapur kollur kokapet gandipet narsingi manchirevula kismatpur bandlaguda jagir kompally bachupally tukkuguda puppalaguda fluted partition led mirror wardrobe",
      category: "Locations",
      url: "/glass-work-kokapet/",
      desc: "Living-dining glass partitions, LED bathroom mirrors, shower cubicles, balcony railings & tinted wardrobes for villas and gated communities."
    },
    {
      title: "Glass Work in HITEC City & Madhapur",
      keywords: "hitec city hitchcity hitech madhapur cyber towers mindspace knowledge city inorbit office glass hitec",
      category: "Locations",
      url: "/glass-work-hitec-city/",
      desc: "Corporate office glazing, conference room acoustic partitions, and sliding doors in HITEC City."
    },
    {
      title: "Glass Work in Banjara Hills & Jubilee Hills",
      keywords: "banjara hills banjara hils jubilee hills film nagar road no 12 luxury shower cubicle banjara balcony railing",
      category: "Locations",
      url: "/glass-work-banjara-hills/",
      desc: "Luxury frameless shower cubicles, 12mm balcony glass railings, and fluted partitions in Banjara Hills."
    },
    {
      title: "Profile Glass Systems & Aluminium Fabrication Hyderabad",
      keywords: "profile glass systems hyderabad aluminium fabrication slim black profile champagne bronze shutter partition",
      category: "Profiles",
      url: "/aluminium-partition-hyderabad/",
      desc: "Slim architectural profile glass systems and custom aluminium fabrication across Hyderabad."
    },
    {
      title: "Toughened Glass Doors Hyderabad",
      keywords: "toughened glass doors hyderabad frameless door swing sliding patch fitting hydraulic door",
      category: "Doors",
      url: "/glass-door-installation-hyderabad/",
      desc: "10mm and 12mm toughened safety glass doors with hydraulic floor springs and slim profiles."
    },
    {
      title: "Glass Work in Manikonda & West Hyderabad",
      keywords: "manikonda kokapet puppalguda narsingi shaikpet tolichowki workshop fabrication glass studio",
      category: "Locations",
      url: "/custom-glass-work-hyderabad/",
      desc: "Direct workshop fabrication hub with fastest same-day site measurement across West Hyderabad."
    }
  ];

  const searchInput = document.getElementById('siteSearchInput');
  const searchResults = document.getElementById('siteSearchResults');
  const defaultSearchSuggestions = document.getElementById('defaultSearchSuggestions');

  window.performSearch = function(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();

    if (!q) {
      searchResults.innerHTML = '';
      if (defaultSearchSuggestions) defaultSearchSuggestions.classList.remove('d-none');
      return;
    }

    if (defaultSearchSuggestions) defaultSearchSuggestions.classList.add('d-none');

    // Filter matching items
    const matches = SEARCH_DATABASE.filter(item => {
      return item.title.toLowerCase().includes(q) ||
             item.keywords.toLowerCase().includes(q) ||
             item.category.toLowerCase().includes(q) ||
             item.desc.toLowerCase().includes(q);
    });

    const safeQuery = escapeHtml(query);

    if (matches.length === 0) {
      searchResults.innerHTML = `
        <div class="text-center py-4">
          <i class="bi bi-search fs-2 text-muted mb-2 d-block"></i>
          <h6 class="fw-bold mb-1">No exact match found for "${safeQuery}"</h6>
          <p class="text-muted small mb-3">Don't worry! We fabricate all custom glass work, partitions, and doors in Hyderabad.</p>
          <div class="d-flex justify-content-center gap-2 flex-wrap">
            <a href="tel:+919266472817" class="btn btn-sm btn-dark"><i class="bi bi-telephone-fill me-1"></i> Call +91 92664 72817</a>
            <a href="https://api.whatsapp.com/send?phone=+919266472817&text=Hi%20GlassStudio,%20I%20am%20looking%20for%20${encodeURIComponent(query)}" target="_blank" class="btn btn-sm btn-success"><i class="bi bi-whatsapp me-1"></i> WhatsApp Us</a>
          </div>
        </div>
      `;
      return;
    }

    let html = `<div class="text-muted small mb-2 fw-semibold">Found ${matches.length} solutions for "${safeQuery}":</div>`;
    matches.forEach(item => {
      const targetUrl = resolveSiteUrl(item.url);
      const waLink = `https://api.whatsapp.com/send?phone=+919266472817&text=Hi%20GlassStudio,%20I%20need%20details%20about%20${encodeURIComponent(item.title)}`;
      const viewBtn = item.product
        ? `<button type="button" class="btn btn-sm btn-outline-dark px-3 py-1" data-search-product="${escapeHtml(item.product)}">View Details</button>`
        : `<a href="${targetUrl}" class="btn btn-sm btn-outline-dark px-3 py-1" data-search-link>${item.url.startsWith('#') ? 'Go to Section' : 'View Page'}</a>`;
      html += `
        <div class="search-result-item d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div>
            <div class="d-flex align-items-center gap-2 mb-1">
              <span class="search-result-badge">${item.category}</span>
              <a href="${targetUrl}" class="fw-bold text-dark text-decoration-none" data-search-link>${item.title}</a>
            </div>
            <p class="text-muted small mb-0">${item.desc}</p>
          </div>
          <div class="d-flex align-items-center gap-2">
            ${viewBtn}
            <a href="${waLink}" target="_blank" rel="noreferrer" class="btn btn-sm btn-success px-3 py-1" aria-label="WhatsApp about ${escapeHtml(item.title)}"><i class="bi bi-whatsapp"></i></a>
          </div>
        </div>
      `;
    });

    searchResults.innerHTML = html;
  };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  // Search result actions: open product details, or close the modal before jumping to an on-page section
  if (searchResults) {
    const searchModalElem = document.getElementById('siteSearchModal');
    searchResults.addEventListener('click', (e) => {
      const productBtn = e.target.closest('[data-search-product]');
      const link = e.target.closest('a[data-search-link]');
      if (productBtn) {
        const key = productBtn.dataset.searchProduct;
        const card = document.querySelector(`.showcase-card[data-product="${CSS.escape(key)}"]`);
        if (!card) { window.location.href = '/#collection-grid'; return; }
        const img = card.dataset.img;
        if (searchModalElem) {
          searchModalElem.addEventListener('hidden.bs.modal', () => window.openProductDetail(key, img), { once: true });
          bootstrap.Modal.getOrCreateInstance(searchModalElem).hide();
        } else {
          window.openProductDetail(key, img);
        }
      } else if (link && link.getAttribute('href').startsWith('#') && searchModalElem) {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        // Section lives on the home page: go there instead
        if (!target) { window.location.href = '/' + link.getAttribute('href'); return; }
        searchModalElem.addEventListener('hidden.bs.modal', () => target.scrollIntoView({ behavior: 'smooth' }), { once: true });
        bootstrap.Modal.getOrCreateInstance(searchModalElem).hide();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      window.performSearch(e.target.value);
    });
  }

  // Quick tag click handler
  window.fillSearchQuery = function(tag) {
    if (searchInput) {
      searchInput.value = tag;
      window.performSearch(tag);
      searchInput.focus();
    }
  };

  // ==========================================
  // 6. Interactive Glass Cost Calculator Logic
  // ==========================================
  const calcState = {
    type: 'partition',
    typeName: 'Office Glass Partition',
    area: 120,
    thickness: '10mm'
  };

  const CALC_DATA = {
    partition: {
      name: 'Office Glass Partition / Cabin',
      unit: 'Sq. Ft.',
      defaultArea: 120,
      rates: {
        '10mm': 320,
        '12mm': 380,
        'acoustic-double': 650,
        'fluted': 480
      },
      features: [
        '10mm / 12mm Certified Toughened Safety Glass',
        'Slim Heavy-Duty Aluminum Profile Frame',
        'Sound Dampening Acoustic Seals (Up to 38 dB)',
        'Free Millimeter Site Measurement in Hyderabad'
      ]
    },
    shower: {
      name: 'Frameless Luxury Shower Cubicle',
      unit: 'Sq. Ft.',
      defaultArea: 45,
      rates: {
        '10mm': 420,
        '12mm': 510,
        'acoustic-double': 580,
        'fluted': 560
      },
      features: [
        '10mm Toughened Glass with Water-Repellent Nano Coating',
        'Solid SS 304 / Brass Rustproof Hinges & Handles',
        'Anti-Leak Magnetic Floor & Wall Gaskets',
        '10-Year Hardware Mechanism Warranty'
      ]
    },
    railing: {
      name: '12mm Toughened Balcony Glass Railing',
      unit: 'Rft (Running Feet)',
      defaultArea: 35,
      rates: {
        '10mm': 1250,
        '12mm': 1650,
        'acoustic-double': 2400,
        'fluted': 1950
      },
      features: [
        '12mm Impact-Resistant Toughened / Laminated Glass',
        'SS 316 Grade Solid Heavy Base Spigots / Channel',
        'High-Rise Wind Load Certified Architecture',
        'Seamless Handrail Option (Slotted SS / Minimal)'
      ]
    },
    door: {
      name: 'Sliding / Pivot Architectural Glass Door',
      unit: 'Sq. Ft.',
      defaultArea: 55,
      rates: {
        '10mm': 390,
        '12mm': 460,
        'acoustic-double': 720,
        'fluted': 540
      },
      features: [
        'Soft-Close Synchronized Hydraulic Dampers',
        'Top-Hung Heavy Duty Track (Zero Bottom Floor Rail)',
        'Architectural Minimal Profile with Designer Handles',
        'Master Technician Precision Installation'
      ]
    },
    glass: {
      name: 'Custom Toughened Safety Glass (Cut to Size)',
      unit: 'Sq. Ft.',
      defaultArea: 80,
      rates: {
        '10mm': 220,
        '12mm': 290,
        'acoustic-double': 480,
        'fluted': 380
      },
      features: [
        'Direct Hyderabad Workshop Fabrication',
        'Edge Polishing, Beveling, CNC Hole Cutting',
        'Fast Delivery & Installation in Hyderabad',
        '100% AIS & Saint-Gobain Certified Glass'
      ]
    }
  };

  function updateCalculator() {
    const data = CALC_DATA[calcState.type];
    if (!data) return;

    const rate = data.rates[calcState.thickness] || data.rates['10mm'];
    const totalMin = Math.round(rate * calcState.area);
    const totalMax = Math.round(totalMin * 1.15);

    const priceDisplay = document.getElementById('calcEstimatedPrice');
    const rateDisplay = document.getElementById('calcRatePerUnit');
    const unitLabel = document.getElementById('calcUnitLabel');
    const featuresList = document.getElementById('calcFeaturesList');
    const waBtn = document.getElementById('calcWhatsAppBtn');

    if (priceDisplay) {
      priceDisplay.textContent = '₹' + totalMin.toLocaleString('en-IN') + ' - ₹' + totalMax.toLocaleString('en-IN');
    }
    if (rateDisplay) {
      rateDisplay.textContent = '₹' + rate.toLocaleString('en-IN') + ' / ' + data.unit;
    }
    if (unitLabel) {
      unitLabel.textContent = data.unit;
    }
    if (featuresList) {
      featuresList.innerHTML = data.features.map(f => '<li><i class="bi bi-check-circle-fill"></i> ' + f + '</li>').join('');
    }
    if (waBtn) {
      const waText = encodeURIComponent(
        'Hi GlassStudio! I used your website price calculator for ' + data.name + '.\n' +
        '• Dimension: ~' + calcState.area + ' ' + data.unit + '\n' +
        '• Glass: ' + calcState.thickness + '\n' +
        '• Estimated Budget: ₹' + totalMin.toLocaleString('en-IN') + ' - ₹' + totalMax.toLocaleString('en-IN') + '\n' +
        'Please provide a final quotation and site measurement visit for my location in Hyderabad.'
      );
      waBtn.href = 'https://api.whatsapp.com/send?phone=+919266472817&text=' + waText;
    }
  }

  // Bind type buttons
  document.querySelectorAll('.calc-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.calc-type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      calcState.type = btn.dataset.type;
      const data = CALC_DATA[calcState.type];
      const areaInput = document.getElementById('calcAreaInput');
      if (areaInput && data) {
        areaInput.value = data.defaultArea;
        calcState.area = data.defaultArea;
      }
      updateCalculator();
    });
  });

  // Bind thickness chips
  document.querySelectorAll('.calc-chip-option[data-thickness]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.calc-chip-option[data-thickness]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      calcState.thickness = chip.dataset.thickness;
      updateCalculator();
    });
  });

  // Bind area input
  const areaInput = document.getElementById('calcAreaInput');
  if (areaInput) {
    areaInput.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) || 1;
      calcState.area = Math.max(1, val);
      updateCalculator();
    });
  }

  // Initial trigger if elements exist
  if (document.getElementById('calcEstimatedPrice')) {
    updateCalculator();
  }
});

