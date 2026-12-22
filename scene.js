/* The view from Miradouro de São Pedro de Alcântara, built once as geometry
   and rendered three ways: woodblock print, white-ink sketchbook, azulejo panel. */
window.Scene = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  const f = n => Math.round(n * 10) / 10;
  let seed = 7;
  const R = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rect = (x, y, w, h) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
  const ell = (cx, cy, rx, ry) => `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;
  const poly = p => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';
  const line = p => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L');
  function el(tag, a, parent) { const e = document.createElementNS(NS, tag); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; }
  function hex(h) { return [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); }
  function mix(a, b, t) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

  /* ---------------- characters ---------------- */
  function coupleBack() {
    // Thomas: short sides, curly top
    const curly = (() => { const cx = 862, cy = 548, n = 12; let p = ''; for (let i = 0; i <= n; i++) { const a = (195 + 150 * i / n) * Math.PI / 180, x = cx + 39 * Math.cos(a), y = cy + 37 * Math.sin(a); if (!i) p = 'M' + f(x) + ' ' + f(y); else { const am = (195 + 150 * (i - .5) / n) * Math.PI / 180; p += ` Q${f(cx + 50 * Math.cos(am))} ${f(cy + 48 * Math.sin(am))} ${f(x)} ${f(y)}`; } } return p + ' C900 558 896 578 881 584 C868 589 856 589 843 584 C828 578 824 560 824 538 Z'; })();
    let curls = ''; [[838, 526], [856, 516], [876, 520], [892, 534], [846, 546], [868, 538], [884, 554], [852, 566], [872, 570], [834, 558]].forEach(([x, y]) => curls += `M${x} ${y} a4 4 0 1 1 6 2 a2.4 2.4 0 1 1 -3.4 -1.4 `);
    const J = 'translate(700 1000) scale(.9) translate(-700 -1000)', JH = J + ' rotate(16 708 600)';
    return [
      // Jennie, a head shorter, her head resting on his shoulder
      { role: 'jencoat', t: J, d: 'M612 1000 L618 800 C620 724 630 682 650 666 C664 655 682 649 700 647 C718 649 736 655 750 666 C770 682 780 724 782 800 L788 1000 Z' },
      { role: 'jencoatline', k: 'line', stroke: 1, w: 1.4, t: J, d: 'M700 664 V1000 M650 668 C644 702 642 742 644 782 M750 668 C756 702 758 742 756 782 M690 940 L700 1000' },
      { role: 'scarf', t: J, d: 'M664 655 C682 668 722 668 742 655 L738 627 C718 638 688 638 666 627 Z' },
      { role: 'scarfline', k: 'line', stroke: 1, w: 1.2, t: J, d: 'M690 644 v20 M712 644 v20' },
      { role: 'jskin', k: 'skin', t: JH, d: 'M692 632 L692 598 L724 598 L724 632 Z' },
      { role: 'jskin', k: 'skin', t: JH, d: ell(708, 568, 31, 37) },
      { role: 'jenhair', t: J, d: 'M724 519 C750 517 768 540 765 570 C763 592 755 604 752 624 C750 652 760 688 762 722 C763 754 754 784 743 809 C741 806 739 803 738 799 C732 816 721 830 707 839 C706 834 704 830 702 826 C693 836 681 842 668 843 C668 838 667 834 666 830 C659 834 652 836 645 834 C649 808 642 782 641 752 C640 712 650 682 659 650 C665 628 663 610 668 588 C675 548 693 521 724 519 Z' },
      { role: 'sheen', k: 'line', stroke: 1, w: 1.4, t: J, d: 'M722 528 C700 544 688 584 682 636 C676 690 664 738 664 806 M730 528 C722 562 710 602 706 652 C701 712 697 764 700 812 M739 532 C749 566 738 606 735 652 C734 706 745 744 736 790 M691 562 q8 -15 20 -20 M744 556 q5 9 4 20 M664 676 q-8 28 -7 58' },
      // Thomas: a wool coat with real shoulders, seams and a turned-up collar
      { role: 'tcoat', d: 'M772 1000 L776 724 C777 672 784 646 806 634 C820 626 836 620 848 617 L876 617 C888 620 904 626 918 634 C940 646 947 672 948 724 L952 1000 Z' },
      { role: 'tcoat2', k: 'dark', d: 'M918 636 C940 648 948 690 950 760 L950 830 C944 834 936 832 930 826 C928 760 924 700 914 660 Z' },
      { role: 'coatline', k: 'line', stroke: 1, w: 1.5, d: 'M862 640 V1000 M806 638 C798 674 796 706 800 738 M918 638 C926 674 928 706 924 738 M862 930 L868 1000 M822 704 q10 6 22 4 M902 704 q-10 6 -22 4' },
      { role: 'skin', d: rect(850, 574, 24, 46) },
      { role: 'tcoat', d: 'M836 625 C838 603 846 595 852 591 L872 591 C878 595 886 603 888 625 C874 631 850 631 836 625 Z' },
      { role: 'skin', d: ell(825, 558, 5.5, 9) }, { role: 'skin', d: ell(899, 558, 5.5, 9) },
      { role: 'skin', d: ell(862, 552, 35, 42) },
      { role: 'thair', d: curly },
      { role: 'curl', d: curls, stroke: 1 },
      // her arm around his waist
      { role: 'jencoat', d: 'M754 766 C774 771 796 775 814 773 C826 772 832 788 822 794 C800 801 776 799 756 792 Z' },
      { role: 'jskin', k: 'skin', d: 'M812 772 C822 765 836 769 837 779 C838 789 828 794 819 792 Z' },
      // his arm around her shoulders
      { role: 'tcoat', d: 'M814 648 C788 642 744 650 708 668 C690 677 676 690 670 702 L688 710 C694 698 712 690 744 684 C774 679 796 680 814 686 Z' },
      { role: 'cuff', k: 'pale', d: 'M670 702 L688 710 L694 700 L677 693 Z' },
      { role: 'skin', d: 'M664 700 C658 708 660 718 670 720 C680 721 686 714 686 708 Z' }
    ];
  }
  // draws a figure; parts that move (a leg, a tail, a head) get a group of their own, hinged where they join the body
  function kit(items, g, shape) {
    let h = null, name = '';
    items.forEach(it => { if (!it.limb) { h = null; name = ''; shape(it, g); return; } if (it.limb[0] !== name) { name = it.limb[0]; h = el('g', { class: 'limb ' + name, style: `transform-origin:${f(it.limb[1])}px ${f(it.limb[2])}px` }, g); } shape(it, h); });
  }
  // a cat out for a walk, seen from the side, feet at 0,0, walking to the right
  function walkItems(who) {
    const big = who === 'miaou', k = big ? 1.42 : 1, R0 = big ? 'miaou' : 'pip', LN = big ? 'stripe' : 'pipstripe', belly = big ? 7 : 0;
    const P = d => d.replace(/-?(\d+\.?\d*|\.\d+)/g, n => f(n * k)), E = (x, y, a, b) => ell(x * k, y * k, a * k, b * k), hinge = (n, x, y) => [n, x * k, y * k];
    const front = x => P(`M${x - 6} -30 C${x - 9} -44 ${x + 8} -47 ${x + 8} -32 C${x + 8} -20 ${x + 4} -12 ${x + 4} -5 C${x + 9} -5 ${x + 11} -1 ${x + 8} 0 L${x - 4} 0 C${x - 4} -10 ${x - 4} -20 ${x - 6} -30 Z`);
    const back = x => P(`M${x - 11} -30 C${x - 12} -46 ${x + 10} -47 ${x + 11} -30 C${x + 11} -22 ${x + 3} -18 ${x + 2} -12 C${x + 1} -9 ${x + 1} -7 ${x + 2} -5 C${x + 8} -5 ${x + 9} -1 ${x + 7} 0 L${x - 5} 0 C${x - 5} -7 ${x - 7} -11 ${x - 8} -16 C${x - 11} -21 ${x - 11} -25 ${x - 11} -30 Z`);
    const b = belly, neck = hinge('nod', 38, -48);
    const S = [
      { role: 'piptail', d: P('M-43 -41 C-58 -42 -70 -56 -63 -72 C-61 -78 -56 -82 -52 -84'), stroke: 1, w: big ? 11 : 6, limb: hinge('wtail', -43, -41) },
      { role: R0, d: front(31), limb: hinge('leg-a', 32, -34) }, { role: R0, d: back(-27), limb: hinge('leg-b', -27, -36) },
      { role: R0, d: P(`M-47 -42 C-47 ${-55 - b * .4} -32 ${-58 - b * .6} -16 ${-56 - b * .5} C-2 ${-54 - b * .3} 10 ${-53 - b * .2} 22 -57 C30 -60 36 -66 42 -68 C54 -64 52 -48 46 -40 C40 -30 30 -27 18 ${-26 + b} C2 ${-22 + b} -14 ${-20 + b} -30 ${-24 + b * .6} C-42 -26 -47 -34 -47 -42 Z`) },
      { role: LN, d: P(`M-27 ${-56 - b * .5} q5 6 2 14 M-15 ${-56 - b * .5} q5 8 2 17 M-3 ${-54 - b * .4} q5 8 2 17 M9 ${-53 - b * .3} q5 7 2 15`), stroke: 1 },
      { role: R0, d: back(-36), limb: hinge('leg-a2', -36, -36) }, { role: R0, d: front(22), limb: hinge('leg-b2', 23, -34) },
      { role: R0, d: P('M40 -66 L38 -86 L51 -74 Z'), limb: neck }, { role: R0, d: P('M54 -74 L65 -86 L66 -66 Z'), limb: neck },
      { role: R0, d: E(53, -61, 16, 14), limb: neck },
      { role: big ? 'face' : LN, d: P('M55 -64 q3.4 3 6.8 0 M46 -64 q2.6 2.4 5 .6 M67 -60 l1.8 1.6 M63 -55 q3 2.4 5.4 -.8 M62 -58 l17 -4 M62 -56 l17 1'), stroke: 1, limb: neck }
    ];
    if (big) S.push({ role: 'hat', d: P('M44 -73 C42 -88 48 -100 62 -101 C58 -92 62 -82 63 -74 Z'), limb: neck }, { role: 'hattrim', d: P('M41 -73 C48 -78 58 -78 65 -74 L64 -69 C57 -73 49 -73 42 -68 Z'), limb: neck }, { role: 'hattrim', d: E(64, -101, 4.2, 4.2), limb: neck });
    else S.push({ role: 'collar', d: P('M38 -51 q5 8 13 6'), stroke: 1, limb: neck });
    return S;
  }
  function pipItems() { return [
      { role: 'piptail', d: 'M590 636 C610 642 618 620 604 606', stroke: 1, w: 6 },
      { role: 'pip', d: 'M552 640 C548 618 556 596 572 592 C588 596 596 618 592 640 Z' },
      { role: 'pip', d: ell(572, 580, 14, 13) },
      { role: 'pip', d: 'M560 574 L561 553 L570 567 Z' }, { role: 'pip', d: 'M584 574 L583 553 L574 567 Z' },
      { role: 'pipstripe', d: 'M560 606 q12 4 24 0 M556 618 q16 5 32 0 M555 630 q17 5 34 0 M566 573 q6 -3 12 0', stroke: 1 },
      { role: 'collar', d: 'M561 592 q11 5 22 0', stroke: 1 }
    ]; }
  function miaouItems() { return [
      { role: 'piptail', d: 'M1040 990 C1076 994 1082 958 1062 942', stroke: 1, w: 11 },
      { role: 'miaou', d: 'M966 996 C956 956 974 910 1010 906 C1046 910 1064 956 1054 996 Z' },
      { role: 'miaou', d: ell(1010, 884, 32, 27) },
      { role: 'miaou', d: 'M984 874 L983 852 L992 850 L1000 862 Z' }, { role: 'miaou', d: 'M1034 878 L1036 850 L1020 866 Z' },
      { role: 'stripe', d: 'M1000 864 l2 8 M1010 862 v9 M1020 864 l-2 8 M982 936 h14 M1024 936 h14 M980 956 h14 M1026 956 h14 M984 976 h12 M1024 976 h12', stroke: 1 },
      { role: 'face', d: 'M993 882 q5 -5 10 0 M1017 882 q5 -5 10 0 M988 896 h-20 M988 900 l-18 5 M1032 896 h20 M1032 900 l18 5', stroke: 1 },
      { role: 'mouth', d: ell(1010, 901, 6, 7) },
      { role: 'hat', d: 'M986 870 C992 842 1018 828 1046 836 L1036 868 Z' },
      { role: 'hattrim', d: 'M984 868 C998 862 1026 862 1040 868 L1040 876 C1026 870 998 870 984 876 Z' },
      { role: 'hattrim', d: ell(1048, 834, 6, 6) }
    ]; }
  function fluffyItems() { return [
      { role: 'dog', d: 'M486 984 C452 992 424 980 428 956 C440 970 460 972 486 966 Z', limb: ['wag', 488, 975] },
      { role: 'dogwhite', d: 'M428 956 C426 968 434 978 446 982 C440 972 436 964 428 956 Z', limb: ['wag', 488, 975] },
      { role: 'dog', d: 'M476 998 C466 962 486 930 530 922 C574 914 622 918 650 930 C670 944 676 974 670 998 Z' },
      { role: 'dogline', d: 'M500 992 C500 962 520 946 548 948 M540 924 l-6 -7 M570 920 l-4 -8 M600 921 l-3 -8', stroke: 1 },
      { role: 'dogwhite', d: 'M632 998 C614 964 620 922 650 908 C674 898 698 910 702 936 C708 966 698 988 682 998 Z' },
      { role: 'dog', d: 'M664 920 C666 896 686 884 706 890 C720 894 730 908 752 920 C762 926 760 940 748 942 C730 946 712 944 700 944 C682 944 666 938 664 920 Z', limb: ['look', 684, 938] },
      { role: 'dogwhite', d: 'M706 892 C712 906 726 918 750 926 L750 938 C728 940 710 934 700 924 C700 912 702 900 706 892 Z', limb: ['look', 684, 938] },
      { role: 'dog', d: 'M674 898 L668 872 C676 874 684 882 688 892 Z', limb: ['look', 684, 938] }, { role: 'dog', d: 'M690 890 L694 868 C700 872 704 880 704 890 Z', limb: ['look', 684, 938] },
      { role: 'dogdark', d: 'M668 872 L676 878 L671 885 Z M694 868 L701 874 L697 880 Z', limb: ['look', 684, 938] },
      { role: 'dogdark', d: ell(754, 930, 4.5, 3.5), limb: ['look', 684, 938] },
      { role: 'dogeye', d: 'M699 910 q5 3 10 0', stroke: 1, limb: ['look', 684, 938] },
      { role: 'dogwhite', d: 'M690 996 C700 984 744 984 762 990 C768 998 750 1003 700 1002 Z' }
    ]; }

  /* ---------------- geometry ---------------- */
  function player(x, y, k) {
    return { group: 'jukebox', fg: true, tf: `translate(${x} ${y}) scale(${k})`, items: [
      { role: 'lid', k: 'red', d: poly([[4, -24], [74, -24], [68, -70], [10, -70]]) },
      { role: 'lidin', k: 'pale', d: poly([[10, -27], [68, -27], [63, -64], [15, -64]]) },
      { role: 'case', k: 'red', d: rect(0, -24, 78, 24) },
      { role: 'caseline', k: 'line', d: 'M0 -12 H78 M60 -5 h8', stroke: 1, w: 2 },
      { role: 'record', k: 'dark', d: ell(32, -26, 24, 6) },
      { role: 'reclabel', k: 'light', d: ell(32, -26, 7, 1.8) },
      { role: 'arm', k: 'line', d: 'M66 -28 L64 -40 L44 -29', stroke: 1, w: 2.4 }
    ] };
  }

  const RP = [[-100, 352], [150, 340], [300, 320], [420, 292], [500, 264], [560, 248], [700, 240], [800, 238], [900, 228], [1000, 222], [1100, 228], [1200, 246], [1300, 278], [1400, 312], [1480, 346], [1560, 362], [1720, 368]];
  function ridge(x) {
    for (let i = 0; i < RP.length - 1; i++) {
      const [x0, y0] = RP[i], [x1, y1] = RP[i + 1];
      if (x <= x1) { const t = Math.max(0, (x - x0) / (x1 - x0)); return y0 + (y1 - y0) * (1 - Math.cos(t * Math.PI)) / 2; }
    }
    return RP[RP.length - 1][1];
  }
  const bump = x => Math.exp(-Math.pow((x - 850) / 300, 2));

  function build() {
    seed = 7;
    const S = [];
    let es = 913; const E = () => { es = es + 0x6D2B79F5 | 0; let t = Math.imul(es ^ es >>> 15, 1 | es); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    let FG = false;
    const add = (role, d, o) => { const s = Object.assign({ role, d, fg: FG }, o || {}); S.push(s); return s; };

    add('sky', rect(-200, -100, 2000, 600));
    for (let i = 0; i < 80; i++) { const x = R() * 1700 - 50, y = R() * 300 - 20; if (y < ridge(x) - 40) add('star', ell(x, y, 1 + R() * 1.4, 1 + R() * 1.4)); }
    for (let i = 0; i < 26; i++) { const x = i % 2 ? 1650 + E() * 160 : -210 + E() * 160, y = E() * 300 - 20; if (y < ridge(x) - 40) add('star', ell(x, y, 1 + E() * 1.4, 1 + E() * 1.4)); }
    add('glow', ell(1390, 112, 70, 70), { r: 70, cx: 1390, cy: 112, big: 1 });
    add('moon', ell(1390, 112, 30, 30));

    add('farbank', 'M1300 340 C1380 318 1460 326 1520 318 C1580 312 1650 320 1720 316 C1780 312 1820 318 1860 316 V370 H1300Z');
    add('river', rect(1300, 334, 560, 40));
    for (let i = 0; i < 6; i++) { const x = 1390 + R() * 280, y = 340 + i * 5; add('riverline', line([[x, y], [x + 20 + R() * 40, y]]), { stroke: 1 }); }

    const top = []; for (let x = -240; x <= 1860; x += 20) top.push([x, ridge(x)]);
    add('hill', 'M-240 1000L' + top.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'L1860 1000Z', { line: line(top) });

    // São Vicente twin towers and a dome on the left ridge
    add('land', rect(198, 290, 126, 60)); add('land', rect(204, 258, 24, 50)); add('land', rect(294, 258, 24, 50));
    add('landroof', poly([[202, 258], [216, 238], [230, 258]])); add('landroof', poly([[292, 258], [306, 238], [320, 258]]));
    add('land', rect(80, 300, 74, 50)); add('landroof', 'M84 300 Q117 252 150 300Z');

    // umbrella pines along the castle hill
    const pines = [];
    for (let x = 440; x < 540; x += 30 + R() * 10) pines.push([x, 0.8]);
    for (let x = 820; x < 1250; x += 34 + R() * 18) pines.push([x, 1]);
    pines.forEach(([x, k]) => {
      const cy = ridge(x) - 10 - R() * 8, rx = (30 + R() * 18) * k, ry = (11 + R() * 5) * k;
      add('trunk', line([[x - 4, cy + 4], [x - 2, ridge(x) + 16]]), { stroke: 1 });
      add('trunk', line([[x + 5, cy + 4], [x + 10, ridge(x) + 16]]), { stroke: 1 });
      add('pine', 'M' + f(x - rx) + ' ' + f(cy + ry * .5) + ' C' + f(x - rx) + ' ' + f(cy - ry) + ' ' + f(x - rx * .3) + ' ' + f(cy - ry * 1.3) + ' ' + f(x) + ' ' + f(cy - ry) + ' C' + f(x + rx * .4) + ' ' + f(cy - ry * 1.4) + ' ' + f(x + rx) + ' ' + f(cy - ry * .8) + ' ' + f(x + rx) + ' ' + f(cy + ry * .4) + ' C' + f(x + rx * .5) + ' ' + f(cy + ry * .9) + ' ' + f(x - rx * .5) + ' ' + f(cy + ry) + ' ' + f(x - rx) + ' ' + f(cy + ry * .5) + 'Z');
    });

    // Castelo de São Jorge
    const wallTop = 214, cren = (x0, x1, y) => { const p = []; for (let x = x0; x < x1; x += 10) { p.push([x, y], [x, y - 5], [x + 5, y - 5], [x + 5, y]); } p.push([x1, y]); return p; };
    const wall = [[536, ridge(536) + 14], [536, wallTop], ...cren(536, 826, wallTop), [826, ridge(826) + 14]];
    for (let x = 826; x >= 536; x -= 20) wall.push([x, ridge(x) + 14]);
    add('castle', poly(wall));
    [[548, 24, 192], [606, 20, 198], [655, 30, 184], [716, 22, 196], [770, 28, 190], [806, 18, 200]].forEach(([x, w, t]) => {
      add('tower', poly([[x, wallTop + 14], [x, t], ...cren(x, x + w, t).slice(0, -1), [x + w, t], [x + w, wallTop + 14]]));
      add('towerside', rect(x + w * .62, t, w * .38, wallTop + 14 - t));
    });
    add('flagpole', line([[670, 180], [670, 160]]), { stroke: 1 }); add('flag', poly([[670, 160], [684, 164], [670, 168]]));
    const cur = []; for (let x = 826; x <= 1270; x += 14) { const y = ridge(x) + 18; cur.push([x, y], [x, y - 4], [x + 7, y - 4], [x + 7, y]); }
    const curB = []; for (let x = 1270; x >= 826; x -= 20) curB.push([x, ridge(x) + 36]);
    add('curtain', poly([...cur, ...curB]));
    [960, 1110, 1230].forEach(x => add('tower', rect(x, ridge(x) + 6, 14, 30)));

    // the city, back to front, following the hill
    const PAL = ['#f1ece1', '#efe6d3', '#e8dcc2', '#f0e2c4', '#e9cdb9', '#d3dde0', '#ead395', '#f2ebe6', '#efe9dc', '#e4d8c6', '#f4efe7'];
    const N = 15;
    const house = (x0, d, s, rnd, put, o) => {
      const w = (52 + rnd() * 70) * s, h = (38 + rnd() * 50) * s * (rnd() < .14 ? 1.5 : 1), x = o && o.right ? x0 - w : x0, cx = x + w / 2;
      const r0 = ridge(cx) + 40 + 48 * bump(cx);
      const base = r0 + (800 - r0) * Math.pow(d, 1.25) + (rnd() - .5) * 8 * s, tp = base - h;
      if (rnd() < .05 && d > .15 && d < .8) { put('tree', ell(cx, base - 10 * s, 20 * s, 15 * s), { z: d }); return { x, w, step: w * .7 }; }
      const ci = (rnd() * PAL.length) | 0;
      if (rnd() < .42) { const sw = w * (.12 + rnd() * .12); if (!(o && o.noSide)) put('side', poly([[x + w, tp], [x + w + sw, tp + 2 * s], [x + w + sw, base + 30 * s], [x + w, base + 30 * s]]), { z: d, c: PAL[ci] }); }
      put('facade', rect(x, tp, w, h + 30 * s), { z: d, c: PAL[ci] });
      const rr = rnd();
      if (rr < .72) { const rh = (6 + rnd() * 7) * s; put('roof', poly([[x - 1.5 * s, tp], [x + w + 1.5 * s, tp], [x + w - rh * 1.3, tp - rh], [x + rh * 1.3, tp - rh]]), { z: d }); }
      else if (rr < .86) put('roof', poly([[x - s, tp], [x + w / 2, tp - (10 + rnd() * 6) * s], [x + w + s, tp]]), { z: d });
      else put('parapet', rect(x - s, tp - 3 * s, w + 2 * s, 3 * s), { z: d });
      if (rnd() < .25 && d > .3) put('roof', rect(x + w * (.2 + rnd() * .5), tp - 14 * s, 4 * s, 8 * s), { z: d });
      const floors = Math.max(1, Math.floor((h - 8 * s) / (17 * s))), cols = Math.max(1, Math.floor((w - 6 * s) / (13 * s)));
      const ww = 4.6 * s, wh = 8.4 * s, gx = (w - cols * ww) / (cols + 1);
      for (let fl = 0; fl < floors; fl++) for (let c = 0; c < cols; c++) {
        if (rnd() < .1) continue;
        const wx = x + gx + c * (ww + gx), wy = tp + 7 * s + fl * 17 * s;
        put('window', rect(wx, wy, ww, wh), { z: d, lit: rnd() < .3, o: rnd() });
        if (d > .55 && (fl === 1 || rnd() < .12)) put('balcony', line([[wx - 1.5 * s, wy + wh + 1.5 * s], [wx + ww + 1.5 * s, wy + wh + 1.5 * s]]), { z: d, stroke: 1 });
      }
      if (rnd() < .06 && d > .25) { const lx = x + w + 2 * s, ly = base - 6 * s; put('glow', ell(lx, ly, 12 * s, 12 * s), { r: 12 * s, cx: lx, cy: ly }); put('lamp', ell(lx, ly, 2 * s, 2 * s), { z: d }); }
      return { x, w, step: w * (.78 + rnd() * .2) };
    };
    for (let i = 0; i < N; i++) {
      const d = i / (N - 1), s = .3 + .95 * d;
      let x = -150 - R() * 40 * s; const x0 = x;
      while (x < 1740) x += house(x, d, s, R, add).step;
      // wide screens: more houses past both ends of the row
      while (x < 1920) x += house(x, d, s, E, add).step;
      const chunks = []; let xr = x0;
      while (xr > -300) { const buf = [], h = house(xr, d, s, E, (...a) => buf.push(a), { right: 1, noSide: 1 }); chunks.push(buf); xr = h.x + h.w * (.12 + E() * .1); }
      chunks.reverse().forEach(c => c.forEach(a => add(...a)));
    }

    // foreground: tree overhanging top-left, terrace railing, pillars, calçada
    FG = true;
    add('branch', 'M-230 96 C-170 70 -110 64 -60 70', { stroke: 1, w: 9 });
    [[-130, 66, 64, 40], [-190, 34, 70, 42], [-120, 124, 52, 32], [-200, 110, 46, 30]].forEach(([x, y, rx, ry]) => add('fgtree', 'M' + f(x - rx) + ' ' + f(y) + ' C' + f(x - rx) + ' ' + f(y - ry * 1.1) + ' ' + f(x + rx * .2) + ' ' + f(y - ry * 1.3) + ' ' + f(x + rx * .5) + ' ' + f(y - ry * .7) + ' C' + f(x + rx * 1.2) + ' ' + f(y - ry * .6) + ' ' + f(x + rx * 1.1) + ' ' + f(y + ry * .8) + ' ' + f(x + rx * .3) + ' ' + f(y + ry * .9) + ' C' + f(x - rx * .2) + ' ' + f(y + ry * 1.2) + ' ' + f(x - rx) + ' ' + f(y + ry * .8) + ' ' + f(x - rx) + ' ' + f(y) + 'Z'));
    add('branch', 'M-60 70 C40 40 140 70 236 112 M90 58 C120 20 170 6 230 -10 M180 92 C210 120 250 130 290 128', { stroke: 1, w: 9 });
    [[-40, 40, 70, 46], [40, 10, 64, 40], [110, -6, 70, 38], [190, -18, 80, 40], [280, -24, 70, 34], [130, 60, 52, 32], [60, 92, 46, 30], [-30, 110, 54, 34], [210, 86, 44, 28], [270, 124, 36, 22], [350, -10, 54, 30]]
      .forEach(([x, y, rx, ry]) => add('fgtree', 'M' + f(x - rx) + ' ' + f(y) + ' C' + f(x - rx) + ' ' + f(y - ry * 1.1) + ' ' + f(x + rx * .2) + ' ' + f(y - ry * 1.3) + ' ' + f(x + rx * .5) + ' ' + f(y - ry * .7) + ' C' + f(x + rx * 1.2) + ' ' + f(y - ry * .6) + ' ' + f(x + rx * 1.1) + ' ' + f(y + ry * .8) + ' ' + f(x + rx * .3) + ' ' + f(y + ry * .9) + ' C' + f(x - rx * .2) + ' ' + f(y + ry * 1.2) + ' ' + f(x - rx) + ' ' + f(y + ry * .8) + ' ' + f(x - rx) + ' ' + f(y) + 'Z'));
    add('stone', rect(-260, 872, 2120, 80)); add('stonetop', line([[-260, 873], [1860, 873]]), { stroke: 1 });
    add('rail', line([[-260, 640], [1860, 640]]), { stroke: 1, w: 7 }); add('rail', line([[-260, 658], [1860, 658]]), { stroke: 1, w: 3 });
    add('rail', line([[-260, 866], [1860, 866]]), { stroke: 1, w: 6 });
    const iron = [];
    const heart = (cx, s, y0) => `M${f(cx)} ${f(y0 + 200 * s)} C${f(cx - 6 * s)} ${f(y0 + 182 * s)} ${f(cx - 52 * s)} ${f(y0 + 142 * s)} ${f(cx - 52 * s)} ${f(y0 + 84 * s)} C${f(cx - 52 * s)} ${f(y0 + 42 * s)} ${f(cx - 24 * s)} ${f(y0 + 26 * s)} ${f(cx - 6 * s)} ${f(y0 + 42 * s)} C${f(cx - 2 * s)} ${f(y0 + 46 * s)} ${f(cx)} ${f(y0 + 54 * s)} ${f(cx)} ${f(y0 + 62 * s)} C${f(cx)} ${f(y0 + 54 * s)} ${f(cx + 2 * s)} ${f(y0 + 46 * s)} ${f(cx + 6 * s)} ${f(y0 + 42 * s)} C${f(cx + 24 * s)} ${f(y0 + 26 * s)} ${f(cx + 52 * s)} ${f(y0 + 42 * s)} ${f(cx + 52 * s)} ${f(y0 + 84 * s)} C${f(cx + 52 * s)} ${f(y0 + 142 * s)} ${f(cx + 6 * s)} ${f(y0 + 182 * s)} ${f(cx)} ${f(y0 + 200 * s)}`;
    const curl = (x, y, r, dir) => `M${f(x)} ${f(y)} a${r} ${r} 0 1 ${dir > 0 ? 1 : 0} ${f(dir * r * 1.6)} ${f(-r * .6)} a${f(r * .55)} ${f(r * .55)} 0 1 ${dir > 0 ? 1 : 0} ${f(-dir * r * .9)} ${f(r * .2)}`;
    [[-306, -70], [-70, 330], [422, 1128], [1220, 1720], [1720, 1956]].forEach(([a, b]) => {
      const n = Math.max(1, Math.round((b - a) / 118)), mw = (b - a) / n;
      for (let k = 0; k < n; k++) {
        const cx = a + mw * (k + .5);
        iron.push(heart(cx, 1, 662), heart(cx, .5, 712));
        iron.push(curl(cx - 30, 708, 9, -1), curl(cx + 30, 708, 9, 1));
        const bx = a + mw * (k + 1);
        if (k < n - 1) iron.push(`M${f(bx)} 660 V864`, `M${f(bx)} 680 C${f(bx - 20)} 680 ${f(bx - 24)} 702 ${f(bx - 10)} 706`, `M${f(bx)} 680 C${f(bx + 20)} 680 ${f(bx + 24)} 702 ${f(bx + 10)} 706`,
          `M${f(bx)} 846 C${f(bx - 20)} 846 ${f(bx - 24)} 824 ${f(bx - 10)} 820`, `M${f(bx)} 846 C${f(bx + 20)} 846 ${f(bx + 24)} 824 ${f(bx + 10)} 820`);
        for (let q = 0; q < 4; q++) iron.push(ell(a + mw * k + mw * (q + .5) / 4, 649, 4, 4));
      }
    });
    [-70, 1720].forEach(bx => iron.push(`M${bx} 660 V864`, `M${bx} 680 C${bx - 20} 680 ${bx - 24} 702 ${bx - 10} 706`, `M${bx} 680 C${bx + 20} 680 ${bx + 24} 702 ${bx + 10} 706`, `M${bx} 846 C${bx - 20} 846 ${bx - 24} 824 ${bx - 10} 820`, `M${bx} 846 C${bx + 20} 846 ${bx + 24} 824 ${bx + 10} 820`));
    iron.forEach(p => add('iron', p, { stroke: 1 }));
    [[330, 92], [1128, 92]].forEach(([x, w]) => {
      add('pillar', rect(x, 600, w, 272)); add('pillarside', rect(x + w * .7, 600, w * .3, 272));
      add('cap', poly([[x - 9, 602], [x - 9, 590], [x + w + 9, 590], [x + w + 9, 602]]));
      add('pillarline', line([[x + 4, 760], [x + w - 4, 760]]), { stroke: 1 });
    });
    add('pave', rect(-260, 950, 2120, 80));
    for (let r = 0; r < 2; r++) { let p = `M-340 ${966 + r * 34}`; for (let x = -340; x < 1880; x += 260) p += ` C${x + 70} ${940 + r * 34} ${x + 190} ${992 + r * 34} ${x + 260} ${966 + r * 34}`; add('pavewave', p, { stroke: 1, w: 15 }); }

    // lantern on the right pillar and a string of lights across the view
    add('post', line([[1212, 590], [1212, 448]]), { stroke: 1, w: 7 });
    add('glow', ell(1212, 418, 90, 90), { r: 90, cx: 1212, cy: 418, big: 1 });
    add('lantern', poly([[1194, 448], [1230, 448], [1236, 404], [1188, 404]]));
    add('lanternglass', poly([[1198, 443], [1226, 443], [1230, 410], [1194, 410]]));
    add('lantern', poly([[1184, 404], [1240, 404], [1212, 384]])); add('lantern', ell(1212, 381, 4, 4));
    const P0 = [236, 112], P1 = [720, 430], P2 = [1208, 400], bez = t => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    add('wire', `M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`, { stroke: 1 });
    for (let i = 1; i < 22; i++) { const [x, y] = bez(i / 22); add('bulbwire', line([[x, y], [x, y + 9]]), { stroke: 1 }); add('glow', ell(x, y + 13, 16, 16), { r: 16, cx: x, cy: y + 13 }); add('bulb', ell(x, y + 13, 4.5, 5.5)); }

    // the two of you, from behind, leaning on the railing
    S.push({ group: 'us', fg: true, items: coupleBack() });
    S.push(player(1126, 590, .95));
    // Pip: slim brown tabby, very distinguished, on the railing
    S.push({ group: 'pip', fg: true, items: pipItems() });
    // Mr Miaou: big grey tabby, ear tipped from his street days, finally outside
    S.push({ group: 'miaou', fg: true, items: miaouItems() });
    S.push({ group: 'pipwalk', fg: true, tf: 'translate(572 640)', items: walkItems('pip') }, { group: 'miaouwalk', fg: true, tf: 'translate(1010 996)', items: walkItems('miaou') });
    // Fluffy the collie, asleep at their feet
    S.push({ group: 'fluffy', fg: true, items: fluffyItems() });
    // her crumble cookie and iced latte, left on the pillar
    S.push({ group: 'treats', fg: true, items: [
      { role: 'plate', d: ell(360, 589, 25, 4.5) },
      { role: 'cookie', d: 'M339 588 C339 579 350 576 360 576 C372 576 381 580 381 588 Z', limb: ['cookie', 360, 588] },
      { role: 'chip', d: ell(351, 583, 2, 1.4) + ell(363, 580, 2, 1.4) + ell(371, 585, 1.8, 1.3), limb: ['cookie', 360, 588] },
      { role: 'glass', d: 'M392 590 L389 550 L413 550 L410 590 Z' },
      { role: 'latte', d: 'M391.6 586 L390.4 568 L411.6 568 L410.4 586 Z', limb: ['latte', 401, 586.4] },
      { role: 'glass', d: rect(395, 554, 8, 7) }
    ] });
    return S;
  }

  /* ---------------- renderers ---------------- */
  const flatten = S => { const o = []; S.forEach(s => s.group ? s.items.forEach(i => o.push(i)) : o.push(s)); return o; };
  function draw(svg, S, paint) {
    S.forEach(s => {
      if (s.group) {
        const g = el('g', { 'data-cat': s.group, class: s.group === 'us' ? '' : 'cat' }, paint.layer());
        s.items.forEach(it => paint.shape(it, g));
      } else paint.shape(s, paint.layer(s));
    });
  }
  function baseSvg(host, cls, label) {
    host.innerHTML = '';
    const svg = el('svg', { viewBox: '0 0 1600 1000', preserveAspectRatio: 'xMidYMid slice', class: 'view ' + cls, role: 'img', 'aria-label': label || 'Night view of Lisbon from the Miradouro de São Pedro de Alcântara, with the castle on the hill, two people leaning on the iron railing, two cats and a collie' });
    host.appendChild(svg);
    return svg;
  }

  /* ---- 1. shin-hanga woodblock print ---- */
  function wood(host) {
    const S = build(), svg = baseSvg(host, 'wood'); svg._S = S;
    svg.innerHTML = `<defs>
      <linearGradient id="w-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="380"><stop offset="0" stop-color="#121a30"/><stop offset=".5" stop-color="#20325a"/><stop offset=".82" stop-color="#4b6386"/><stop offset="1" stop-color="#8c97a4"/></linearGradient>
      <linearGradient id="w-fg" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="420"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="w-fade" maskUnits="userSpaceOnUse" x="-200" y="0" width="2000" height="420"><rect x="-200" y="0" width="2000" height="420" fill="url(#w-fg)"/></mask>
      <filter id="w-carve" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>
      <filter id="w-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .28  0 0 0 0 .2  0 0 0 -.9 .62"/></filter>
      <filter id="w-wood" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".0025 .09" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .05  0 0 0 0 .07  0 0 0 0 .12  0 0 0 -.6 .55"/></filter>
    </defs>`;
    const art = el('g', { filter: 'url(#w-carve)', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    const NIGHT = '#24304a', KEY = '#11141f', OFF = 'translate(1.5 1) ';
    const C = {
      sky: 'url(#w-sky)', star: '#efe6cf', moon: '#f3e9c9', farbank: '#18223a', river: '#2c3e60', hill: '#1b2535', land: '#8e8f93', landroof: '#4c3a3a',
      pine: '#15231e', castle: '#58627a', tower: '#626d86', towerside: '#47506a', curtain: '#4e5870', flag: '#a63a31', tree: '#14201c', lamp: '#f8dd92',
      fgtree: '#0f1a15', stone: '#6c7180', pillar: '#7c818d', pillarside: '#5e6370', cap: '#8f949e', pave: '#979ca7', lantern: '#0e1015', lanternglass: '#f8dd92', bulb: '#f8d77e',
      tcoat: '#263049', thair: '#2a211c', skin: '#b18c74', jencoat: '#bdb29e', jenhair: '#0e0e11', scarf: '#ab333a', pip: '#5a4636', pipbow: '#2e6a4e', dog: '#b4783f', dogwhite: '#e6ddcb', dogdark: '#1f1510', plate: '#e4dccb', cookie: '#bb8448', chip: '#3a2418', glass: '#b9c6d2', latte: '#b98a5e',
      miaou: '#7c766d', tcoat2: '#1c2438', cuff: '#4a5470', jskin: '#a8826a', lid: '#7d2a25', lidin: '#e3d6bd', case: '#9b3530', record: '#141414', reclabel: '#f2c25c', mouth: '#5a2328', hat: '#ab333a', hattrim: '#ece4d4'
    };
    const STROKE = { riverline: ['#8fa2bd', 1.5], trunk: ['#15231e', 2.2], branch: ['#0b0f0d', 9], balcony: [KEY, .9], rail: ['#0d0f14', 7], iron: ['#0d0f14', 5], pavewave: ['#2a2f3a', 15], post: ['#0d0f14', 7], wire: ['#0d0f14', 1.6], bulbwire: ['#0d0f14', 1.2], flagpole: [KEY, 1.5], pillarline: ['#5e6370', 2], stonetop: ['#959aa6', 2], piptail: ['#4a3a2c', 6], stripe: ['#433e37', 3], face: ['#1c1d22', 2], pipstripe: ['#2c2119', 2.4], collar: ['#2e6a4e', 2.4], coatline: ['#141a2c', 1.4], jencoatline: ['#8a8170', 1.3], scarfline: ['#6e2026', 1.2], caseline: ['#5a1d1a', 2], arm: ['#d9d2c2', 2.4], curl: ['#2a2420', 1.3], sheen: ['#2b2a30', 2], dogline: ['#7a4c26', 2], dogeye: ['#1f1510', 2] };
    const KW = { tcoat2: () => 1.2, cuff: () => 1.2, jskin: () => 1.6, lid: () => 1.4, case: () => 1.4, dog: () => 1.6, dogwhite: () => 1.4, plate: () => 1, cookie: () => 1, glass: () => 1, facade: d => .35 + .8 * d, roof: d => .35 + .7 * d, side: d => .3 + .5 * d, parapet: d => .3 + .5 * d, castle: () => 1.1, tower: () => 1.1, curtain: () => 1, land: () => .9, landroof: () => .9, hill: () => 1.4, pillar: () => 2.2, cap: () => 2.2, stone: () => 2, lantern: () => 1.5, tcoat: () => 2, jencoat: () => 2, jenhair: () => 1.6, thair: () => 1.6, skin: () => 1.6, scarf: () => 1.6, pip: () => 1.6, miaou: () => 1.8, hat: () => 1.6, hattrim: () => 1.4, pipbow: () => 1.2, farbank: () => 1, tree: () => .8, pine: () => 1, fgtree: () => 1.2, window: d => d > .7 ? .5 : 0 };
    function shape(s, g) {
      if (s.role === 'glow') {
        if (!s.big && s.r < 14) { el('path', { d: s.d, fill: '#f8dd92', opacity: .22 }, g); return; }
        [1, .72, .48].forEach((k, i) => el('circle', { cx: s.cx, cy: s.cy, r: f(s.r * k), fill: '#f6dfa0', opacity: [.07, .09, .12][i] }, g));
        return;
      }
      if (s.stroke) { const [c0, w] = STROKE[s.role] || [KEY, 2], c = s.role === 'piptail' && s.w > 8 ? C.miaou : c0; if (s.role === 'piptail') el('path', { d: s.d, fill: 'none', stroke: KEY, 'stroke-width': s.w + 2.6 }, g); el('path', { d: s.d, fill: 'none', stroke: c, 'stroke-width': s.w || w, opacity: s.role === 'riverline' ? .55 : null, transform: s.t }, g); return; }
      let fill = C[s.role];
      if (s.role === 'facade') fill = mix(s.c, NIGHT, .64 - .32 * s.z);
      if (s.role === 'side') fill = mix(s.c, '#141b2d', .78);
      if (s.role === 'roof') fill = mix('#b65a3c', NIGHT, .52 - .3 * s.z);
      if (s.role === 'parapet') fill = mix('#e8e0cf', NIGHT, .6 - .3 * s.z);
      if (s.role === 'window') fill = s.lit ? (s.z > .5 && s.o < .5 ? '#fbe3a0' : '#f2c25c') : mix('#e8e0cf', '#121827', .78 - .1 * s.z);
      const big = !['window', 'star', 'riverline'].includes(s.role);
      el('path', { d: s.d, fill, transform: big ? OFF + (s.t || '') : s.t }, g);
      const kw = KW[s.role];
      if (kw) { const w = kw(s.z || 0); if (w > 0) el('path', { d: s.d, fill: 'none', stroke: KEY, 'stroke-width': f(w), transform: s.t }, g); }
    }
    S.forEach(s => {
      if (s.group) { const g = el('g', { 'data-cat': s.group, class: s.group === 'us' ? '' : 'cat', transform: s.tf }, art); kit(s.items, g, shape); }
      else shape(s, art);
    });
    // printed snow specks, wood grain in the sky, paper grain over everything
    const sp = el('g', { fill: '#efe7d2', class: 'fk' }, svg);
    for (let i = 0; i < 260; i++) el('circle', { cx: f(R() * 1600), cy: f(R() * 1000), r: f(.7 + R() * 1.8), opacity: f(.5 + R() * .5) }, sp);
    { const wg = el('g', { mask: 'url(#w-fade)' }, svg); el('rect', { x: -200, y: 0, width: 2000, height: 420, filter: 'url(#w-wood)', opacity: .9 }, wg); }
    el('rect', { x: -200, y: -100, width: 2000, height: 1200, filter: 'url(#w-grain)', style: 'mix-blend-mode:multiply', opacity: .55 }, svg);
    // title slip and seal, like the cartouche on a shin-hanga print: upright letters, read top to bottom
    chrome(svg, (g, x0, y0, x1) => {
    const c = el('g', { class: 'cartouche', 'font-family': 'Shippori Mincho, serif', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g);
    const cx = Math.min(1500, x1 - 70), top = y0 + 62, H = 238;
    el('rect', { x: cx - 36 + 3, y: top + 3, width: 72, height: H, fill: '#11141f', opacity: .35 }, c);
    el('rect', { x: cx - 36, y: top, width: 72, height: H, fill: '#ece2c8', stroke: '#11141f', 'stroke-width': 2 }, c);
    el('rect', { x: cx - 30, y: top + 6, width: 60, height: H - 12, fill: 'none', stroke: '#11141f', 'stroke-width': .8 }, c);
    el('line', { x1: cx - 8, y1: top + 14, x2: cx - 8, y2: top + H - 14, stroke: '#11141f', 'stroke-width': .6, opacity: .5 }, c);
    [...'LISBOA'].forEach((ch, i) => { const t = el('text', { x: cx + 11, y: top + 30 + i * 35.6, 'font-size': 26, 'font-weight': 500, fill: '#11141f' }, c); t.textContent = ch; });
    [...'NATAL'].forEach((ch, i) => { const t = el('text', { x: cx - 20, y: top + 30 + i * 22, 'font-size': 14, fill: '#11141f', opacity: .8 }, c); t.textContent = ch; });
    const sy = top + H + 10;
    el('rect', { x: cx - 22, y: sy, width: 44, height: 44, fill: '#b3322e', rx: 2 }, c);
    el('rect', { x: cx - 18, y: sy + 4, width: 36, height: 36, fill: 'none', stroke: '#f3e7cf', 'stroke-width': 1, rx: 1, opacity: .85 }, c);
    const s1 = el('text', { x: cx, y: sy + 22.5, 'font-size': 15, 'font-weight': 700, fill: '#f3e7cf' }, c); s1.textContent = 'J♥T';
    });
    return svg;
  }

  /* ---- 2. sketchbook, white ink and gold on black paper ---- */
  const LISBON_NOTES = [
    [40, 866, 'Miradouro de São Pedro de Alcântara', 34, 0, -1.5], [44, 898, '24 Dec, 1:47am. last tram gone.', 24, 1, -1.5],
    [880, 160, 'the castle', 28, 0, -4, 'M914 168 C918 180 920 190 900 196'], [1000, 520, 'us, end of the night', 32, 1, -3, 'M1000 528 C976 540 960 552 946 570'],
    [300, 512, 'Pip (very distinguished)', 28, 0, -6, 'M470 520 C510 530 534 548 548 576'], [236, 978, 'Fluffy, asleep', 26, 0, -3, 'M384 968 C400 966 412 964 424 962'],
    [1072, 930, 'Mr Miaou, outside at last', 28, 0, -3, 'M1070 922 C1058 914 1052 908 1044 900'], [1250, 560, 'our jukebox', 26, 1, -4, 'M1248 566 C1236 572 1222 570 1212 562'], [1450, 975, 'T. ♥', 36, 1, -6]];
  function sketch(host, o) {
    o = Object.assign({ S: null, paper: '#161514', ink: '#f1ebdf', gold: '#e1a83f', font: 'Caveat, cursive', notes: LISBON_NOTES, cls: 'sketch', label: null, grid: false }, o || {});
    const S = o.S || build(), svg = baseSvg(host, o.cls, o.label), P = o.paper; svg._S = S;
    svg.innerHTML = `<defs>
      <filter id="k-paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.1 .62"/></filter>
      <filter id="k-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
      <radialGradient id="k-vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
    </defs>`;
    el('rect', { x: -200, y: -100, width: 2000, height: 1200, fill: P }, svg);
    if (o.grid) { const gg = el('g', { stroke: o.ink, opacity: .09, 'stroke-width': 1 }, svg); for (let x = 0; x <= 1600; x += 40) el('path', { d: `M${x} 0V1000` }, gg); for (let y = 0; y <= 1000; y += 40) el('path', { d: `M0 ${y}H1600` }, gg); }
    el('rect', { x: -200, y: -100, width: 2000, height: 1200, filter: 'url(#k-paper)', opacity: .07 }, svg);
    const rc = rough.svg(svg), W = o.ink, G = o.gold;
    const glowG = el('g', { filter: 'url(#k-glow)' }, svg);
    const ink = el('g', {}, svg);
    const put = (node, g, op) => { if (op != null) node.setAttribute('opacity', op); (g || ink).appendChild(node); return node; };
    const rp = (d, o, g, op) => put(rc.path(d, Object.assign({ stroke: W, strokeWidth: 1, roughness: 1, bowing: .8 }, o)), g, op);
    const hatch = (gap, ang, col, wt) => ({ fill: col || W, fillStyle: 'hachure', hachureGap: gap, hachureAngle: ang, fillWeight: wt || .5 });
    const SOLID = new Set(['jskin', 'tcoat2', 'cuff', 'dog', 'dogwhite', 'plate', 'cookie', 'glass', 'hill', 'land', 'castle', 'tower', 'curtain', 'facade', 'roof', 'parapet', 'side', 'pine', 'tree', 'fgtree', 'stone', 'pillar', 'cap', 'lantern', 'tcoat', 'jencoat', 'skin', 'jenhair', 'thair', 'pip', 'miaou', 'hat', 'hattrim', 'scarf', 'pipbow']);
    const TONED = { dark: 2.4, hair: 2, mid: 4.5, wood: 4, brick: 3.6, red: 3, green: 3.2, water: 0 };
    function shape(s, g) {
      const d = s.d, dd = s.z;
      if (s.t) g = el('g', { transform: s.t }, g || ink);
      const solid = SOLID.has(s.role) || ['dark', 'hair', 'mid', 'wood', 'brick', 'red', 'green', 'pale', 'skin', 'snow'].includes(s.k);
      if (solid && !(s.role === 'facade' && dd < .18)) el('path', { d, fill: P }, g || ink);
      switch (s.role) {
        case 'sky': case 'pave': case 'river': case 'farbank': return;
        case 'star': { const b = el('g', { stroke: W, 'stroke-width': 1, opacity: .55 }, g || ink); const m = d.match(/M([\d.-]+) ([\d.-]+)/), x = +m[1] + 1.5, y = +m[2]; el('path', { d: `M${x - 3} ${y}h6M${x} ${y - 3}v6` }, b); return; }
        case 'moon': rp(d, Object.assign({ strokeWidth: 1.4, roughness: .8 }, hatch(3.2, -40, G, .9)), g); return;
        case 'glow': el('circle', { cx: s.cx, cy: s.cy, r: f(s.r * (s.big ? .55 : .7)), fill: G, opacity: s.big ? .28 : .3 }, glowG); return;
        case 'riverline': rp(d, { strokeWidth: .8, stroke: R() < .4 ? G : W }, g, .6); return;
        case 'hill': rp(s.line, { strokeWidth: 1.3, roughness: 1.5 }, g, .9); return;
        case 'land': rp(d, { strokeWidth: .9 }, g, .8); return;
        case 'landroof': rp(d, Object.assign({ strokeWidth: .9 }, hatch(3, -45)), g, .7); return;
        case 'pine': rp(d, Object.assign({ strokeWidth: .9, roughness: 2 }, hatch(2.6, -25, W, .4)), g, .55); return;
        case 'tree': rp(d, Object.assign({ strokeWidth: .6, roughness: 2.2 }, hatch(2.4, -25, W, .4)), g, .45); return;
        case 'trunk': case 'flagpole': rp(d, { strokeWidth: .8 }, g, .7); return;
        case 'branch': rp(d, { strokeWidth: 2.2, roughness: 1.5 }, g, .8); return;
        case 'castle': case 'curtain': rp(d, Object.assign({ strokeWidth: 1.1 }, hatch(5, -45, W, .35)), g, .8); return;
        case 'tower': rp(d, { strokeWidth: 1.1 }, g, .9); return;
        case 'towerside': rp(d, Object.assign({ stroke: 'none' }, hatch(2.6, -45, W, .45)), g, .7); return;
        case 'flag': rp(d, Object.assign({ strokeWidth: .8 }, hatch(1.5, 0, G, .7)), g); return;
        case 'facade': if (dd < .18) return; rp(d, { strokeWidth: f(.35 + .7 * dd), roughness: .9, bowing: .4 }, g, f(.4 + .5 * dd)); return;
        case 'roof': case 'parapet':
          if (dd < .18) { rp(d, { strokeWidth: .5, roughness: .8 }, g, .5); return; }
          rp(d, Object.assign({ strokeWidth: f(.4 + .6 * dd), roughness: .9 }, hatch(f(2.6 + 2.2 * dd), -55, W, .4)), g, f(.45 + .4 * dd)); return;
        case 'side': if (dd < .3) return; rp(d, Object.assign({ stroke: 'none' }, hatch(2.6, 60, W, .4)), g, .45); return;
        case 'window': {
          const m = d.match(/M([\d.-]+) ([\d.-]+)h([\d.-]+)v([\d.-]+)/);
          if (s.shop) { rp(d, Object.assign({ strokeWidth: 1 }, hatch(3.4, -50, G, .7)), g); return; }
          if (!m) { if (s.lit) el('path', { d, fill: G, opacity: .85 }, g || ink); else if (R() < .35) el('path', { d, fill: 'none', stroke: W, 'stroke-width': .5, opacity: .45 }, g || ink); return; }
          const [x, y, w, h] = [+m[1], +m[2], +m[3], +m[4]];
          if (s.lit) el('path', { d: `M${f(x + R() * .6)} ${f(y)}l${f(w)} ${f(R() * .8 - .4)}l${f(R() * .6 - .3)} ${f(h)}l${f(-w)} ${f(R() * .6 - .3)}Z`, fill: G, opacity: f(.75 + .25 * R()) }, g || ink);
          else if (dd > .42 && R() < .7) el('path', { d: `M${f(x)} ${f(y)}l${f(w)} ${f(R() - .5)}M${f(x + w)} ${f(y)}l${f(R() - .5)} ${f(h)}M${f(x)} ${f(y + h)}l${f(w)} 0M${f(x)} ${f(y)}l0 ${f(h)}`, fill: 'none', stroke: W, 'stroke-width': .5, opacity: .5 }, g || ink);
          return;
        }
        case 'balcony': rp(d, { strokeWidth: .7 }, g, .7); return;
        case 'lamp': el('path', { d, fill: G }, g || ink); return;
        case 'fgtree': rp(d, Object.assign({ strokeWidth: 1.4, roughness: 2.4 }, hatch(3, -30, W, .55)), g, .5); return;
        case 'stone': rp(d, { strokeWidth: 1.4 }, g, .85); for (let x = -40; x < 1700; x += 60 + R() * 60) rp(line([[x, 880 + R() * 20], [x + 30 + R() * 30, 880 + R() * 60]]), { strokeWidth: .5 }, g, .3); return;
        case 'stonetop': case 'pillarline': rp(d, { strokeWidth: 1 }, g, .8); return;
        case 'pillar': case 'cap': rp(d, { strokeWidth: 1.5 }, g, .95); return;
        case 'pillarside': rp(d, Object.assign({ stroke: 'none' }, hatch(3.2, -45, W, .5)), g, .6); return;
        case 'rail': rp(d, { strokeWidth: s.w > 5 ? 2.2 : 1.2, roughness: .7 }, g); return;
        case 'iron': rp(d, { strokeWidth: 1.6, roughness: .6, bowing: .4 }, g, .95); return;
        case 'pavewave': rp(d, { strokeWidth: 1, roughness: 1.2 }, g, .7); rp(d, { strokeWidth: 1, roughness: 1.2 }, g, .7).setAttribute('transform', 'translate(0 13)'); return;
        case 'post': rp(d, { strokeWidth: 2.4 }, g); return;
        case 'lantern': rp(d, { strokeWidth: 1.4 }, g); return;
        case 'lanternglass': rp(d, Object.assign({ strokeWidth: 1 }, hatch(2, -45, G, .9)), g); return;
        case 'wire': rp(d, { strokeWidth: .8, roughness: .5 }, g, .8); return;
        case 'bulbwire': rp(d, { strokeWidth: .7, roughness: .4 }, g, .7); return;
        case 'bulb': el('path', { d, fill: G }, g || ink); return;
        case 'tcoat': rp(d, Object.assign({ strokeWidth: 1.8, transform: s.t }, hatch(6, -45, W, .5)), g, .9); return;
        case 'jencoat': rp(d, { strokeWidth: 1.8 }, g, .95); return;
        case 'scarf': rp(d, Object.assign({ strokeWidth: 1.2 }, hatch(2.2, 10, G, .8)), g); return;
        case 'skin': case 'jskin': case 'cuff': rp(d, { strokeWidth: 1.4 }, g, .9); return;
        case 'tcoat2': rp(d, Object.assign({ stroke: 'none' }, hatch(3, -45, W, .5)), g, .7); return;
        case 'jenhair': rp(d, Object.assign({ strokeWidth: 1.4, roughness: 1.4 }, hatch(1.8, 4, W, .55)), g); return;
        case 'thair': rp(d, Object.assign({ strokeWidth: 1.4, roughness: 1.6 }, hatch(1.9, 20, W, .6)), g); return;
        case 'pip': rp(d, Object.assign({ strokeWidth: 1.4 }, hatch(2.4, -40, W, .5)), g); return;
        case 'piptail': rp(d, { strokeWidth: 1.6 }, g); return;
        case 'pipbow': case 'hat': rp(d, Object.assign({ strokeWidth: 1.2 }, hatch(2, -30, G, .8)), g); return;
        case 'miaou': rp(d, { strokeWidth: 1.6 }, g); return;
        case 'stripe': case 'face': rp(d, { strokeWidth: 1.2, roughness: .6 }, g); return;
        case 'mouth': case 'hattrim': case 'plate': case 'glass': case 'lidin': rp(d, { strokeWidth: 1.2 }, g); return;
        case 'record': rp(d, Object.assign({ strokeWidth: 1 }, hatch(1.6, 0, W, .5)), g); return;
        case 'dog': rp(d, Object.assign({ strokeWidth: 1.5, roughness: 1.6 }, hatch(4, -30, W, .45)), g); return;
        case 'dogwhite': rp(d, { strokeWidth: 1.4, roughness: 1.8 }, g); return;
        case 'dogdark': case 'chip': el('path', { d, fill: W }, g || ink); return;
        case 'cookie': rp(d, Object.assign({ strokeWidth: 1.1 }, hatch(2.2, -20, G, .7)), g); return;
        case 'latte': rp(d, Object.assign({ stroke: 'none' }, hatch(2, 0, G, .6)), g); return;
        case 'dogline': case 'dogeye': case 'pipstripe': case 'curl': case 'sheen': case 'collar': rp(d, { strokeWidth: s.role === 'collar' ? 1.4 : 1, roughness: .7, stroke: s.role === 'collar' ? G : W }, g, s.role === 'sheen' ? .5 : .9); return;
      }
      // anything else: drawn by its tone
      const k = s.k;
      if (!k || k === 'sky' || k === 'bg') return;
      if (k === 'star') { const m = d.match(/M([\d.-]+) ([\d.-]+)/); if (m) el('path', { d: `M${+m[1] - 1.5} ${m[2]}h6M${+m[1] + 1.5} ${+m[2] - 3}v6`, stroke: W, 'stroke-width': 1, opacity: .55 }, g || ink); return; }
      if (k === 'glow') { if (s.cx != null) el('circle', { cx: s.cx, cy: s.cy, r: f(s.r * .6), fill: G, opacity: .28 }, glowG); return; }
      if (k === 'light' || k === 'moon') { if (s.stroke) rp(d, { strokeWidth: s.w ? Math.min(2, s.w) : 1, stroke: G }, g); else if (s.big) rp(d, Object.assign({ strokeWidth: 1.2 }, hatch(2.4, -40, G, .9)), g); else el('path', { d, fill: G, opacity: .9 }, g || ink); return; }
      if (s.stroke || k === 'line') { rp(d, { strokeWidth: s.w ? Math.min(2.2, Math.max(.7, s.w * .4)) : 1, roughness: .8 }, g, s.op || .9); return; }
      if (k === 'water') { rp(d, { strokeWidth: .8, roughness: 1.4 }, g, .4); return; }
      const gap = TONED[k];
      if (gap) rp(d, Object.assign({ strokeWidth: s.lw || 1.2, roughness: 1.1 }, hatch(gap, s.ang != null ? s.ang : -45, k === 'red' ? G : W, .45)), g, s.op || (k === 'mid' || k === 'wood' ? .8 : .9));
      else rp(d, { strokeWidth: s.lw || 1.2, roughness: 1 }, g, s.op || .9);
    }
    S.forEach(s => {
      if (s.group) { const g = el('g', { 'data-cat': s.group, class: s.group === 'us' ? '' : 'cat', transform: s.tf }, ink); kit(s.items, g, shape); }
      else shape(s, ink);
    });
    // sketcher's notes
    const note = (x, y, txt, size, col, rot, par) => { const t = el('text', { x, y, 'font-family': o.font, 'font-size': size, fill: col || W, stroke: P, 'stroke-width': 7, 'paint-order': 'stroke', 'stroke-linejoin': 'round', transform: `rotate(${rot || 0} ${x} ${y})` }, par || ink); t.textContent = txt; return t; };
    const edge = (o.notes || []).filter(n => n[0] < 160 && !n[6]);
    (o.notes || []).forEach(n => { const [x, y, txt, size, gold, rot, arrow] = n; if (edge.includes(n)) return; note(x, y, txt, size, gold ? G : W, rot); if (arrow) rp(arrow, { strokeWidth: 1.1, stroke: gold ? G : W }); });
    // captions by the left edge stay on screen when a narrower window crops the sides
    if (edge.length) chrome(svg, (g, x0) => edge.forEach(([x, y, txt, size, gold, rot]) => note(f(Math.max(x, x0 + 34)), y, txt, size, gold ? G : W, rot, g)), ink);
    if (!o.grid) chrome(svg, (g, x0, y0, x1, y1) => el('rect', { x: f(x0), y: f(y0), width: f(x1 - x0), height: f(y1 - y0), fill: 'url(#k-vig)' }, g));
    return svg;
  }

  /* ---- 3. azulejo panel that turns to night ---- */
  function azul(host) {
    const S = build(), svg = baseSvg(host, 'azul'); svg._S = S;
    const Cb = '#1f4296', K = '#132a6b', O = '#d39a2b', Gz = '#f3f0e7', AU = '#f1b544';
    svg.innerHTML = `<defs>
      <filter id="a-brush" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3" result="g"/><feColorMatrix in="g" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.55" result="ga"/><feComposite in="d" in2="ga" operator="in"/></filter>
      <filter id="a-glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <pattern id="a-tile" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="none" stroke="#c9c1b0" stroke-width="2"/><path d="M3 3 H77" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/><path d="M3 3 V77" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/></pattern>
      <linearGradient id="a-gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>
    </defs>`;
    el('rect', { x: -200, y: -100, width: 2000, height: 1200, fill: Gz }, svg);
    const A = { star: null, moon: [null, K, 2], farbank: [Cb, null, 0, .55], river: [Cb, null, 0, .28], hill: [Cb, K, 1.4, .42], land: [Gz, K, 1.2], landroof: [Cb, K, .8, .5],
      pine: [Cb, K, 1, .85], castle: [Cb, K, 1.4, .2], tower: [Cb, K, 1.4, .3], towerside: [Cb, null, 0, .25], curtain: [Cb, K, 1.2, .18], flag: [O, K, .8], tree: [Cb, null, 0, .8],
      fgtree: [Cb, K, 1.4, .85], stone: [Cb, K, 1.6, .14], pillar: [Gz, K, 2], pillarside: [Cb, null, 0, .22], cap: [Gz, K, 2], pave: [Gz, null, 0], lantern: [K, K, 1], lanternglass: [Gz, K, 1.2], bulb: [Gz, K, 1],
      tcoat: [Cb, K, 2, .82], thair: [K, K, 1.5, .95], skin: [Gz, K, 1.6], jencoat: [Gz, K, 2], jenhair: [K, K, 1.5, .95], scarf: [O, K, 1.4], pip: [Cb, K, 1.4, .7], tcoat2: [K, null, 0, .55], cuff: [Gz, K, 1.2], jskin: [Gz, K, 1.6], pipbow: [O, K, 1], dog: [O, K, 1.4, .85], dogwhite: [Gz, K, 1.4], dogdark: [K, null, 0], plate: [Gz, K, 1], cookie: [O, K, 1], lid: [Cb, K, 1.4, .8], lidin: [Gz, K, 1], case: [Cb, K, 1.4, .9], record: [K, null, 0], reclabel: [O, null, 0], chip: [K, null, 0], glass: [Gz, K, 1], latte: [O, null, 0, .6], miaou: [Cb, K, 1.8, .42], mouth: [K, K, 1], hat: [O, K, 1.4], hattrim: [Gz, K, 1.2] };
    const ST = { riverline: [Gz, 1.5], trunk: [K, 2], branch: [K, 8], balcony: [K, .9], rail: [K, 7], iron: [K, 5], pavewave: [Cb, 15], post: [K, 7], wire: [K, 1.6], bulbwire: [K, 1.2], flagpole: [K, 1.5], pillarline: [K, 1.6], stonetop: [K, 2], piptail: [K, 6], stripe: [K, 3], face: [K, 2], pipstripe: [K, 2.4], collar: [O, 2.4], coatline: [K, 1.4], jencoatline: [Cb, 1.2], scarfline: [K, 1], caseline: [Gz, 1.6], arm: [Gz, 2.2], curl: [Gz, 1.3], sheen: [Cb, 2], dogline: [K, 2], dogeye: [K, 2] };
    const NC = '#4a63b8';
    const over = (c, a) => a == null || a >= 1 ? c : mix(Gz, c, a);
    const mul = c => { const A = hex(c), B = hex(NC); return '#' + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, '0')).join(''); };
    let NIGHT = false, gold = null;
    const F = (c, a) => NIGHT ? { fill: mul(over(c, a)) } : { fill: c, 'fill-opacity': a == null ? null : a };
    const K2 = c => NIGHT ? mul(c) : c;
    function shape(s, g) {
      const r = s.role;
      if (r === 'sky') { for (let i = 0; i < 9; i++) { const x = R() * 1500, y = 40 + R() * 220, w = 120 + R() * 260; el('path', { d: `M${f(x)} ${f(y)} C${f(x + w * .3)} ${f(y - 10)} ${f(x + w * .7)} ${f(y + 8)} ${f(x + w)} ${f(y - 2)}`, stroke: Cb, 'stroke-width': f(4 + R() * 9), 'stroke-linecap': 'round', fill: 'none', opacity: f(.12 + R() * .16) }, g); } return; }
      if (r === 'star') { el('path', { d: s.d, fill: AU }, gold); return; }
      if (r === 'glow') { if (!NIGHT) el('circle', { cx: s.cx, cy: s.cy, r: f(s.r * (s.big ? .2 : .35)), fill: AU, opacity: s.big ? .3 : .35, filter: 'url(#a-glow)' }, gold); return; }
      if (r === 'moon') { el('path', { d: s.d, fill: 'none', stroke: K, 'stroke-width': 2 }, g); el('path', { d: s.d, fill: AU, filter: 'url(#a-glow)' }, gold); return; }
      if (r === 'lamp' || r === 'bulb' || r === 'lanternglass') { if (A[r]) el('path', Object.assign({ d: s.d, stroke: K2(A[r][1]), 'stroke-width': A[r][2] }, F(A[r][0])), g); if (!NIGHT) el('path', { d: s.d, fill: AU, filter: 'url(#a-glow)' }, gold); return; }
      if (s.stroke) { const [c, w] = ST[r] || [K, 2]; el('path', { d: s.d, fill: 'none', stroke: K2(r === 'pavewave' ? over(c, .85) : c), 'stroke-width': s.w || w, 'stroke-linecap': 'round', transform: s.t }, g); return; }
      if (r === 'facade') { el('path', { d: s.d, fill: Gz, stroke: K, 'stroke-width': f(.3 + .8 * s.z), opacity: .95 }, g); return; }
      if (r === 'roof' || r === 'parapet') { el('path', { d: s.d, fill: Cb, 'fill-opacity': f(.32 + .28 * s.z), stroke: K, 'stroke-width': f(.3 + .5 * s.z) }, g); return; }
      if (r === 'side') { el('path', { d: s.d, fill: Cb, opacity: .26 }, g); return; }
      if (r === 'window') {
        el('path', { d: s.d, fill: Cb, opacity: s.z < .3 ? .6 : .85 }, g);
        if (s.lit && s.z > .12) el('path', { d: s.d, fill: AU, style: `transition-delay:${f(1.2 + s.o * 5)}s` }, gold);
        return;
      }
      const a = A[r]; if (!a) return;
      el('path', Object.assign({ d: s.d, stroke: a[1] ? K2(a[1]) : 'none', 'stroke-width': a[2] || 0, transform: s.t || null }, a[0] ? F(a[0], a[3]) : { fill: 'none' }), g);
    }
    // background painting, then night glaze over it, then its gold
    const paintBG = el('g', { filter: 'url(#a-brush)' }, svg);
    el('rect', { x: -200, y: -100, width: 2000, height: 1200, fill: NC, class: 'nightglaze', style: 'mix-blend-mode:multiply' }, svg);
    const goldBG = el('g', { class: 'gold' }, svg);
    // foreground is painted twice, in day and in night glaze colours, and cross-fades
    const paintFG = el('g', { filter: 'url(#a-brush)' }, svg);
    const paintFGn = el('g', { filter: 'url(#a-brush)', class: 'fgn' }, svg);
    const goldFG = el('g', { class: 'gold' }, svg);
    const drawOne = (s, P) => { if (s.group) { const g = el('g', { 'data-cat': s.group, class: s.group === 'us' ? '' : 'cat', transform: s.tf }, P); kit(s.items, g, shape); } else shape(s, P); };
    S.forEach(s => {
      if (!s.fg) { gold = goldBG; NIGHT = false; drawOne(s, paintBG); return; }
      gold = goldFG; NIGHT = false; drawOne(s, paintFG); NIGHT = true; drawOne(s, paintFGn);
    });
    NIGHT = false;
    // glaze: tile seams, slight tint per tile, crackle, gloss
    const tiles = el('g', { 'pointer-events': 'none', style: 'mix-blend-mode:multiply' }, svg);
    for (let y = 0; y < 1000; y += 80) for (let x = 0; x < 1600; x += 80) { const v = R(); if (v < .5) el('rect', { x, y, width: 80, height: 80, fill: v < .25 ? '#9a8f78' : '#fff', opacity: f(.02 + R() * .05) }, tiles); }
    for (let i = 0; i < 60; i++) { const x = R() * 1600, y = R() * 1000; el('path', { d: `M${f(x)} ${f(y)}l${f(R() * 30 - 15)} ${f(R() * 30 - 15)}l${f(R() * 26 - 13)} ${f(R() * 26 - 13)}`, stroke: '#7d7564', 'stroke-width': .6, fill: 'none', opacity: .35 }, tiles); }
    { let es = 77; const E = () => (es = (es * 16807) % 2147483647) / 2147483647; for (let y = 0; y < 1000; y += 80) for (const x of [-240, -160, -80, 1600, 1680, 1760]) { const v = E(); if (v < .5) el('rect', { x, y, width: 80, height: 80, fill: v < .25 ? '#9a8f78' : '#fff', opacity: f(.02 + E() * .05) }, tiles); } }
    el('rect', { x: -240, y: -80, width: 2080, height: 1160, fill: 'url(#a-tile)' }, tiles);
    // baroque border
    chrome(svg, (bd, X0, Y0, X1, Y1) => {
    const B = 46, L = X0 + B, T = Y0 + B, Rr = X1 - B, Bt = Y1 - B;
    el('path', { d: `M-400 -400H2000V1400H-400Z M${f(L)} ${f(T)}V${f(Bt)}H${f(Rr)}V${f(T)}Z`, fill: Gz, 'fill-rule': 'evenodd' }, bd);
    const motif = (x, y, rot) => { const g = el('g', { transform: `translate(${f(x)} ${f(y)}) rotate(${rot})` }, bd);
      el('path', { d: 'M-34 6 C-34 -14 -12 -18 -6 -6 C-2 2 -12 8 -16 2 M34 6 C34 -14 12 -18 6 -6 C2 2 12 8 16 2 M-20 14 C-8 4 8 4 20 14', fill: 'none', stroke: Cb, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      el('path', { d: 'M0 -16 C8 -8 8 4 0 10 C-8 4 -8 -8 0 -16Z', fill: O, stroke: K, 'stroke-width': 1.2 }, g); };
    const nx = Math.max(1, Math.round((Rr - L) / 80)), ny = Math.max(1, Math.round((Bt - T) / 80)), sx = (Rr - L) / nx, sy = (Bt - T) / ny;
    for (let i = 0; i < nx; i++) { motif(L + (i + .5) * sx, Y0 + B / 2, 0); motif(L + (i + .5) * sx, Y1 - B / 2, 180); }
    for (let j = 0; j < ny; j++) { motif(X0 + B / 2, T + (j + .5) * sy, -90); motif(X1 - B / 2, T + (j + .5) * sy, 90); }
    [[X0 + B / 2, Y0 + B / 2], [X1 - B / 2, Y0 + B / 2], [X0 + B / 2, Y1 - B / 2], [X1 - B / 2, Y1 - B / 2]].forEach(([x, y]) => { el('circle', { cx: f(x), cy: f(y), r: 16, fill: O, stroke: K, 'stroke-width': 2 }, bd); el('circle', { cx: f(x), cy: f(y), r: 6, fill: Cb }, bd); });
    el('rect', { x: f(L), y: f(T), width: f(Rr - L), height: f(Bt - T), fill: 'none', stroke: K, 'stroke-width': 4 }, bd);
    el('rect', { x: f(L + 6), y: f(T + 6), width: f(Rr - L - 12), height: f(Bt - T - 12), fill: 'none', stroke: O, 'stroke-width': 2 }, bd);
    });
    chrome(svg, (g, x0, y0, x1, y1) => el('rect', { x: f(x0), y: f(y0), width: f(x1 - x0), height: f(y1 - y0), fill: 'url(#a-gloss)' }, g));
    return svg;
  }


  /* ================= more places ================= */
  // frames, titles and borders: redrawn against the visible edges whenever the window changes shape
  function chrome(svg, draw, parent) {
    const g = el('g', { class: 'chrome', 'pointer-events': 'none' }, parent || svg);
    const fn = (x0, y0, x1, y1) => { while (g.firstChild) g.firstChild.remove(); draw(g, x0, y0, x1, y1); };
    (svg._chrome = svg._chrome || []).push(fn); fn(0, 0, 1600, 1000); return g;
  }
  const addTo = S => (role, d, k, o) => { const s = Object.assign({ role, d, k }, o || {}); S.push(s); return s; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const wavy = (x0, x1, y, amp, step) => { let p = `M${f(x0)} ${f(y)}`; for (let x = x0; x < x1; x += step) p += ` Q${f(x + step / 2)} ${f(y + (R() < .5 ? -amp : amp * .6))} ${f(Math.min(x1, x + step))} ${f(y)}`; return p; };
  const kitTf = (dx, dy, k) => `translate(${f(dx)} ${f(dy)}) scale(${k})`;

  /* ---- Chicago River, from the boat, looking east along the main branch ---- */
  function chicago() {
    seed = 33; const S = [], A = addTo(S), VX = 800, VY = 470;
    A('sky', rect(-200, -100, 2000, 640), 'sky');
    for (let i = 0; i < 70; i++) A('star', ell(R() * 1600, 70 + R() * 230, .8 + R(), .8 + R()), 'star');
    A('glow', ell(VX, VY - 40, 260, 120), 'glow', { cx: VX, cy: VY - 30, r: 260, big: 1, cool: 1 });
    const cloud = (x, y, w) => `M${f(x)} ${f(y)} a14 14 0 0 1 14 -14 h${f(w * .25)} a20 20 0 0 1 38 -8 a16 16 0 0 1 30 8 h${f(w * .45)} a14 14 0 0 1 0 28 h${f(-(w * .7 + 82))} a14 14 0 0 1 -14 -14 Z`;
    [[300, 200, 160], [880, 150, 220], [1180, 250, 140], [560, 300, 120]].forEach(([x, y, w]) => A('cloud', cloud(x, y, w), 'mid', { fog: .9 }));
    // far east, toward the lake: Aon Center, Two Prudential's spire, Navy Pier's wheel
    for (let x = 640; x < 960; x += 8 + R() * 14) {
      const w = 10 + R() * 18, fall = 1 - Math.min(1, Math.abs(x + w / 2 - VX) / 200), h = 10 + R() * 60 * fall;
      A('far', rect(x, VY - h, w, h + 8), 'dark');
      for (let wy = VY - h + 3; wy < VY - 4; wy += 5) for (let wx = x + 2; wx < x + w - 2; wx += 4) if (R() < .2) A('window', rect(wx, wy, 1.8, 2.6), 'light', { lit: 1 });
    }
    A('aon', rect(838, VY - 176, 30, 180), 'pale');
    A('aonline', [0, 1, 2, 3, 4, 5].map(i => `M${841 + i * 4.8} ${VY - 172}V${VY - 4}`).join(''), 'line', { stroke: 1, w: .8, op: .35 });
    A('pru', rect(808, VY - 128, 22, 132), 'mid', { shade: .3 });
    A('pru', poly([[808, VY - 128], [830, VY - 128], [819, VY - 156]]), 'mid', { shade: .3 });
    A('spire', line([[819, VY - 156], [819, VY - 176]]), 'light', { stroke: 1, w: 1.5 });
    A('wheel', `M${746} ${VY - 16} m-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0` + Array.from({ length: 8 }, (_, i) => `M746 ${VY - 16}l${f(13 * Math.cos(i * Math.PI / 4))} ${f(13 * Math.sin(i * Math.PI / 4))}`).join(''), 'light', { stroke: 1, w: 1.2 });
    // the river
    A('river', poly([[-200, VY + 190], [VX - 6, VY + 2], [VX + 6, VY + 2], [1800, VY + 190], [1800, 1100], [-200, 1100]]), 'water');
    for (let i = 0; i < 26; i++) { const y = VY + 14 + Math.pow(R(), 1.6) * 300, sp = (y - VY) * 3.2, x = VX + (R() - .5) * sp; A('ripple', line([[x, y], [x + 8 + (y - VY) * .25, y]]), 'line', { stroke: 1, w: 1.2, op: .35 }); }
    [[712, 80, .8], [690, 60, .6], [452, 90, .5], [1056, 70, .55], [905, 60, .5], [600, 50, .45], [800, 30, .7]].forEach(([x, len, o]) => {
      for (let j = 0; j < 7; j++) { const y = VY + 18 + j * len / 7; A('refl', line([[x - 6 + R() * 12, y], [x - 2 + R() * 12, y + 3]]), 'light', { stroke: 1, w: 3 + R() * 3, op: o * (1 - j / 9) }); }
    });
    const parts = [];
    const P = (side, D, h) => [VX + side * 1000 / D, VY + 182 / D - h / D];
    const SKIP = { '-1': [[1.9, 2.8], [3.1, 3.7], [4.1, 4.9], [7, 8.2], [9, 10.4]], '1': [[2.9, 3.5], [4.4, 5.1], [6.2, 7]] };
    const fogOf = D => Math.min(1, Math.max(0, (D - 1.5) / 11));
    [-1, 1].forEach(side => {
      let D = 1.02;
      while (D < 22) {
        const D1 = D * (1.14 + R() * .3), H = (D < 2 ? 380 : 260) + R() * (D < 2 ? 420 : 360);
        if (!SKIP[side].some(([a, b]) => D1 > a && D < b)) parts.push({ D, side, kind: 'face', D1, H, shade: R() });
        D = D1;
      }
      for (const Dl of [1.6, 2.4, 3.6, 5.2, 7.5, 11]) parts.push({ D: Dl - .01, side, kind: 'lamp' });
      [[1, 3], [3, 6.9], [6.9, 40]].forEach(([a, b]) => parts.push({ D: a + .01, side, kind: 'bank', a, b }));
    });
    parts.push({ D: 2.05, kind: 'marina' }, { D: 2.6, kind: 'marina', xf: .8 }, { D: 3.35, kind: 'ama' }, { D: 4.4, kind: 'glass' }, { D: 7.4, kind: 'wrigley' }, { D: 9.6, kind: 'tribune' },
      { D: 3.15, kind: 'jewel' }, { D: 4.7, kind: 'mather' }, { D: 6.5, kind: 'london' }, { D: 3.0, kind: 'bridge' }, { D: 6.9, kind: 'bridge', dusable: 1 });
    parts.sort((a, b) => b.D - a.D);
    const front = (side, D, xf) => VX + side * 1000 / D * xf;
    const refl = (cx, w, n, o) => { for (let j = 0; j < n; j++) { const x = cx + (R() - .5) * w, y = VY + 12 + R() * 40 + j * 9; A('refl', line([[x, y], [x + 1, y + 6 + R() * 8]]), 'light', { stroke: 1, w: 2 + R() * 4, op: o * (1 - j / (n + 2)) }); } };
    parts.forEach(p => {
      const D = p.D, s = 1 / D, by = VY + 182 / D - 8 * s, n0 = S.length;
      if (p.kind === 'face') {
        const n0 = P(p.side, p.D, 0), n1 = P(p.side, p.D, p.H), f0 = P(p.side, p.D1, 0), f1 = P(p.side, p.D1, p.H);
        A('cside', poly([n0, f0, f1, n1]), 'mid', { shade: p.shade });
        const q = (u, v) => lerp(lerp(n0, f0, u), lerp(n1, f1, u), v);
        A('cornice', poly([n1, f1, q(1, .975), q(0, .975)]), 'pale', { shade: p.shade });
        const floors = Math.max(4, Math.round(p.H / 24)), cols = Math.max(2, Math.round((1 / p.D - 1 / p.D1) * 1000 / 22));
        for (let j = 1; j < floors - 1; j++) {
          const office = R() < .28, rate = office ? .92 : .3;
          for (let i = 0; i < cols; i++) {
            const lit = R() < rate; if (!lit && R() < .4) continue;
            const u0 = (i + .2) / cols, u1 = (i + .74) / cols, v0 = (j + .22) / floors, v1 = (j + .72) / floors;
            A('window', poly([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)]), 'light', { lit, warm: office ? 0 : 1 });
          }
        }
        for (let k = 0; k < 3; k++) { const u = R(), bx = lerp(n0, f0, u)[0], byy = lerp(n0, f0, u)[1] + 30 / p.D, gap = 6 + 9 / p.D, o = .2 + R() * .2; for (let j = 0; j < 4; j++) { const y = byy + 6 + j * gap, hw = 2 + j * 1.2 + 4 / p.D; A('refl', line([[bx - hw + R() * 2, y], [bx + hw, y + 1.5]]), 'light', { stroke: 1, w: 1.6 + 2 / p.D, op: o * (1 - j / 5) }); } }
      } else if (p.kind === 'bank') {
        const top = [], bot = [];
        for (const d of [1, 1.3, 1.8, 2.5, 3, 3.5, 5, 6.9, 7, 10, 15, 25, 40].filter(d => d >= p.a && d <= p.b)) { top.push(P(p.side, d, 0)); bot.push(P(p.side, d, -30)); }
        A('bank', poly([...top, ...bot.reverse()]), 'mid', { shade: .85 });
        A('bankline', line(top), 'line', { stroke: 1, w: 2, op: .5 });
      } else if (p.kind === 'lamp') {
        const [x, y] = P(p.side, D, 70), [bx, by0] = P(p.side, D, 0);
        A('glow', ell(x, y, 120 * s, 120 * s), 'glow', { cx: x, cy: y, r: 120 * s });
        A('lamppost', line([[bx, by0], [x, y]]), 'line', { stroke: 1, w: Math.max(1, 5 * s) });
        A('lamplight', ell(x, y, 10 * s + 1, 10 * s + 1), 'light');
      } else if (p.kind === 'marina') {
        // Marina City: the two corncobs, parking spiralling up the bottom, scalloped balconies above
        const cx = front(-1, D, p.xf || .86), w = 230 * s, h = 1150 * s, fl = 40, fh = h / fl;
        const cob = (i0, i1, roof) => {
          let d = `M${f(cx - w / 2)} ${f(by - i0 * fh)}`;
          for (let i = i0; i < i1; i++) d += ` Q${f(cx - w / 2 - fh * .7)} ${f(by - (i + .5) * fh)} ${f(cx - w / 2)} ${f(by - (i + 1) * fh)}`;
          d += roof ? ` Q${f(cx)} ${f(by - h - w * .1)} ${f(cx + w / 2)} ${f(by - h)}` : ` H${f(cx + w / 2)}`;
          for (let i = i1 - 1; i >= i0; i--) d += ` Q${f(cx + w / 2 + fh * .7)} ${f(by - (i + .5) * fh)} ${f(cx + w / 2)} ${f(by - i * fh)}`;
          return d + 'Z';
        };
        A('marina', cob(0, fl, 1), 'pale'); refl(cx, w, 7, .55);
        A('marinapark', cob(0, 12), 'mid', { shade: .55 });
        for (let i = 1; i < 12; i++) A('ramp', `M${f(cx - w / 2 - 1)} ${f(by - i * fh)} Q${f(cx)} ${f(by - i * fh + fh * .7)} ${f(cx + w / 2 + 1)} ${f(by - i * fh - fh * .35)}`, 'line', { stroke: 1, w: Math.max(.6, 2.4 * s), op: .45 });
        for (let i = 1; i < 11; i++) for (let c = 0; c < 5; c++) if (R() < .18) A('carlight', rect(cx - w / 2 + w * (c + .4) / 5, by - (i + .55) * fh, w / 22, fh * .22), 'light', { op: .7 });
        for (let i = 13; i < fl; i++) {
          const y = by - i * fh;
          A('slab', `M${f(cx - w / 2 - 2)} ${f(y)} Q${f(cx)} ${f(y + fh * .7)} ${f(cx + w / 2 + 2)} ${f(y)}`, 'line', { stroke: 1, w: Math.max(.8, 4 * s), op: .75 });
          for (let c = 0; c < 6; c++) if (R() < .45) A('window', rect(cx - w / 2 + w * (c + .3) / 6, y - fh * .72, w / 13, fh * .42), 'light', { lit: 1 });
        }
      } else if (p.kind === 'ama') {
        // AMA Plaza: Mies's black tower, a fine grid of mullions
        const cx = front(-1, D, .74), w = 300 * s, h = 1120 * s;
        A('ama', rect(cx - w / 2, by - h, w, h), 'dark'); refl(cx, w, 6, .45);
        A('amagrid', Array.from({ length: 15 }, (_, i) => `M${f(cx - w / 2 + w * i / 14)} ${f(by - h)}V${f(by)}`).join(''), 'line', { stroke: 1, w: .7, op: .35 });
        for (let r = 0; r < 44; r++) for (let c = 0; c < 14; c++) if (R() < .28) A('window', rect(cx - w / 2 + w * c / 14 + 1, by - h + r * h / 44 + 1, w / 14 - 2, h / 44 - 2), 'light', { lit: 1 });
      } else if (p.kind === 'glass') {
        // the tall glass tower at Wabash: stepped setbacks and a spire
        const cx = front(-1, D, .5);
        const tiers = [[380, 0, 900], [330, 900, 1420], [270, 1420, 1760], [200, 1760, 1960]]; refl(cx, 60, 7, .5);
        tiers.forEach(([w, h0, h1], i) => {
          A('glass', rect(cx - w * s / 2, by - h1 * s, w * s, (h1 - h0) * s), 'mid', { shade: .05 + i * .03 });
          A('glassedge', line([[cx - w * s / 2, by - h1 * s], [cx + w * s / 2, by - h1 * s]]), 'light', { stroke: 1, w: 1.6, op: .8 });
          A('glassfacet', rect(cx + w * s * .3, by - h1 * s, w * s * .2, (h1 - h0) * s), 'dark', { op: .28 });
          for (let r = 0; r < (h1 - h0) / 34; r++) for (let c = 0; c < w / 32; c++) if (R() < .22) A('window', rect(cx - w * s / 2 + c * 32 * s + 4 * s, by - h1 * s + r * 34 * s + 6 * s, 18 * s, 14 * s), 'light', { lit: 1 });
        });
        A('spire', line([[cx, by - 1960 * s], [cx, by - 2400 * s]]), 'pale', { stroke: 1, w: 2.2 });
      } else if (p.kind === 'wrigley') {
        // the Wrigley Building: white terracotta, floodlit, clock tower on the south tower
        const cx = front(-1, D, .6);
        refl(cx, 40, 8, .8);
        A('wrigley', rect(cx - 640 * s, by - 760 * s, 420 * s, 760 * s), 'pale');
        A('wrigley', rect(cx - 220 * s, by - 900 * s, 440 * s, 900 * s), 'pale');
        A('wrigley', rect(cx - 80 * s, by - 1500 * s, 160 * s, 620 * s), 'pale');
        A('wrigley', rect(cx - 58 * s, by - 1640 * s, 116 * s, 150 * s), 'pale');
        A('wrigley', rect(cx - 36 * s, by - 1740 * s, 72 * s, 110 * s), 'pale');
        A('wrigley', poly([[cx - 36 * s, by - 1740 * s], [cx + 36 * s, by - 1740 * s], [cx, by - 1900 * s]]), 'pale');
        A('clockface', ell(cx, by - 1340 * s, 46 * s, 46 * s), 'light');
        for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) if (R() < .55) A('window', rect(cx - 600 * s + c * 92 * s, by - 700 * s + r * 84 * s, 34 * s, 46 * s), 'light', { lit: 1 });
      } else if (p.kind === 'tribune') {
        // Tribune Tower: a gothic crown with flying buttresses
        const cx = front(-1, D, .28), w = 220 * s, h = 1100 * s;
        A('tribune', rect(cx - w / 2, by - h, w, h), 'pale', { shade: .3 });
        const t = by - h;
        A('tribune', poly([[cx - w / 2, t], [cx - w / 2 - 16 * s, t - 120 * s], [cx - w / 4, t - 40 * s], [cx - w / 6, t - 190 * s], [cx, t - 60 * s], [cx + w / 6, t - 190 * s], [cx + w / 4, t - 40 * s], [cx + w / 2 + 16 * s, t - 120 * s], [cx + w / 2, t]]), 'pale', { shade: .3 });
        A('tribune', rect(cx - w * .3, t - 160 * s, w * .6, 160 * s), 'pale', { shade: .3 });
        for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) if (R() < .5) A('window', rect(cx - w / 2 + 14 * s + c * 50 * s, by - h + 30 * s + r * 70 * s, 22 * s, 40 * s), 'light', { lit: 1 });
      } else if (p.kind === 'jewel') {
        // 35 East Wacker, the Jewelers Building, crowned with its dome
        const cx = front(1, D, .8);
        A('jewel', rect(cx - 170 * s, by - 920 * s, 340 * s, 920 * s), 'mid', { shade: .15 }); refl(cx, 80, 6, .45);
        A('jewel', rect(cx - 80 * s, by - 1160 * s, 160 * s, 240 * s), 'mid', { shade: .05 });
        A('jewel', rect(cx - 64 * s, by - 1200 * s, 128 * s, 40 * s), 'pale');
        A('dome', `M${f(cx - 64 * s)} ${f(by - 1200 * s)} Q${f(cx)} ${f(by - 1400 * s)} ${f(cx + 64 * s)} ${f(by - 1200 * s)}Z`, 'light', { big: 1 });
        A('spire', line([[cx, by - 1300 * s], [cx, by - 1380 * s]]), 'pale', { stroke: 1, w: 1.6 });
        for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) if (R() < .5) A('window', rect(cx - 150 * s + c * 52 * s, by - 890 * s + r * 62 * s, 22 * s, 34 * s), 'light', { lit: 1 });
      } else if (p.kind === 'mather') {
        // Mather Tower: the skinniest one, an octagonal crown and a spire
        const cx = front(1, D, .58);
        A('mather', rect(cx - 150 * s, by - 720 * s, 300 * s, 720 * s), 'pale', { shade: .45 });
        A('mather', rect(cx - 156 * s, by - 726 * s, 312 * s, 14 * s), 'pale', { shade: .2 });
        for (let r = 0; r < 11; r++) for (let c = 0; c < 6; c++) if (R() < .45) A('window', rect(cx - 130 * s + c * 46 * s, by - 690 * s + r * 60 * s, 20 * s, 32 * s), 'light', { lit: 1 });
        A('mather', rect(cx - 64 * s, by - 1260 * s, 128 * s, 560 * s), 'pale', { shade: .2 });
        A('mather', rect(cx - 46 * s, by - 1400 * s, 92 * s, 140 * s), 'pale', { shade: .2 });
        A('mather', poly([[cx - 34 * s, by - 1400 * s], [cx + 34 * s, by - 1400 * s], [cx + 26 * s, by - 1500 * s], [cx - 26 * s, by - 1500 * s]]), 'light', { big: 1 });
        A('mather', poly([[cx - 22 * s, by - 1500 * s], [cx + 22 * s, by - 1500 * s], [cx, by - 1700 * s]]), 'pale', { shade: .2 });
        for (let r = 0; r < 16; r++) for (let c = 0; c < 3; c++) if (R() < .5) A('window', rect(cx - 50 * s + c * 36 * s, by - 1240 * s + r * 32 * s, 16 * s, 18 * s), 'light', { lit: 1 });
      } else if (p.kind === 'london') {
        // London Guarantee Building at Michigan Avenue: colonnade and a little temple on top
        const cx = front(1, D, .52);
        A('london', rect(cx - 230 * s, by - 680 * s, 460 * s, 680 * s), 'pale', { shade: .2 });
        A('london', rect(cx - 230 * s, by - 760 * s, 460 * s, 80 * s), 'pale', { shade: .1 });
        A('column', Array.from({ length: 12 }, (_, i) => `M${f(cx - 220 * s + i * 40 * s)} ${f(by - 752 * s)}V${f(by - 688 * s)}`).join(''), 'line', { stroke: 1, w: Math.max(.6, 6 * s), op: .5 });
        A('london', rect(cx - 52 * s, by - 860 * s, 104 * s, 100 * s), 'pale', { shade: .1 });
        A('dome', `M${f(cx - 60 * s)} ${f(by - 860 * s)} Q${f(cx)} ${f(by - 980 * s)} ${f(cx + 60 * s)} ${f(by - 860 * s)}Z`, 'light', { big: 1 });
        for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) if (R() < .55) A('window', rect(cx - 210 * s + c * 56 * s, by - 640 * s + r * 70 * s, 24 * s, 40 * s), 'light', { lit: 1 });
      }
      if (p.kind === 'bridge') {
        // bascule bridges; the DuSable bridge at Michigan Avenue has its four stone bridge houses
        const y = VY + 182 / D, xl = VX - (p.dusable ? 1080 : 1000) / D, xr = VX + 1080 / D, top = y - 92 * s, bot = top + 26 * s;
        A('bridge', rect(xl, top, xr - xl, bot - top), 'red');
        if (p.dusable) A('bridge', rect(xl, top - 26 * s, xr - xl, 12 * s), 'red');
        A('truss', `M${f(xl)} ${f(top + 4 * s)} H${f(xr)}` + Array.from({ length: 14 }, (_, i) => ` M${f(xl + (xr - xl) * i / 14)} ${f(bot)} L${f(xl + (xr - xl) * (i + .5) / 14)} ${f(top)}`).join(''), 'line', { stroke: 1, w: Math.max(.6, 3 * s), op: .6 });
        for (let i = 0; i <= 24; i++) A('bulb', ell(xl + (xr - xl) * i / 24, top - (p.dusable ? 16 : 2) * s, 2.4 * s + .6, 2.4 * s + .6), 'light');
        const houses = p.dusable ? [xl - 60 * s, xl + 90 * s, xr - 170 * s, xr - 20 * s] : [xr - 70 * s];
        houses.forEach(hx => {
          const hw = p.dusable ? 90 : 120, hh = p.dusable ? 220 : 110;
          A('bhouse', rect(hx, top - hh * s, hw * s, (hh + 26) * s), 'pale');
          if (p.dusable) A('bhouse', rect(hx - 6 * s, top - hh * s - 14 * s, (hw + 12) * s, 14 * s), 'pale');
          else A('broof', poly([[hx - 12 * s, top - hh * s], [hx + (hw + 12) * s, top - hh * s], [hx + hw / 2 * s, top - (hh + 60) * s]]), 'red');
          A('window', rect(hx + hw * .28 * s, top - hh * .78 * s, hw * .44 * s, hh * (p.dusable ? .26 : .36) * s), 'light', { lit: 1 });
        });
      }
      const fg = fogOf(D); for (let i = n0; i < S.length; i++) { const t = S[i]; if (t.k !== 'light' && t.k !== 'glow' && t.role !== 'refl' && !(t.role === 'window' && t.lit)) t.fog = fg; }
    });
    // the boat: canopy and lights above, rail and bench below
    const B = (role, d, k, o) => A(role, d, k, Object.assign({ fg: true }, o || {}));
    B('canopy', rect(-200, -100, 2000, 166), 'dark', { shade: 1 });
    let vr = '', vc = '';
    for (let x = -200, i = 0; x < 1800; x += 48, i++) { const sc = `M${x} 62 h48 v6 a24 24 0 0 1 -48 0 Z`; if (i % 2) vr += sc; else vc += sc; }
    B('valance', vr, 'red'); B('valance', vc, 'pale');
    B('valanceline', 'M-200 62 H1800', 'line', { stroke: 1, w: 3 });
    B('wire', 'M-40 76 Q400 120 800 82 T1640 80', 'line', { stroke: 1, w: 1.5 });
    for (let i = 1; i < 30; i++) { const x = -40 + i * 57, y = 76 + Math.sin(i / 29 * Math.PI * 2) * 18 + 16; B('glow', ell(x, y + 12, 18, 18), 'glow', { cx: x, cy: y + 12, r: 22 }); B('bulb', ell(x, y + 12, 5, 6.5), 'light'); B('bulbwire', line([[x, y], [x, y + 6]]), 'line', { stroke: 1, w: 1.2 }); }
    B('pole', rect(38, 90, 16, 750), 'dark'); B('pole', rect(1546, 90, 16, 750), 'dark');
    B('poleline', 'M44 92 V838 M1552 92 V838', 'light', { stroke: 1, w: 1.5, op: .45 });
    B('rail', line([[-100, 774], [1700, 774]]), 'light', { stroke: 1, w: 5, op: .85 });
    B('rail', line([[-100, 804], [1700, 804]]), 'light', { stroke: 1, w: 2.5, op: .7 });
    for (let x = 60; x < 1600; x += 150) B('rail', line([[x, 774], [x, 842]]), 'light', { stroke: 1, w: 4, op: .8 });
    B('gunwale', rect(-100, 838, 1800, 34), 'wood', { shade: .8 });
    B('gunline', 'M-100 840 H1700', 'light', { stroke: 1, w: 2, op: .6 });
    S.push({ group: 'jukebox', fg: true, items: [
      { role: 'radiohandle', k: 'line', d: 'M1002 792 C1004 772 1048 772 1050 792', stroke: 1, w: 4 },
      { role: 'radio', k: 'red', d: 'M992 838 V800 Q992 792 1000 792 H1052 Q1060 792 1060 800 V838 Z' },
      { role: 'grille', k: 'line', d: 'M1000 804 h24 M1000 812 h24 M1000 820 h24 M1000 828 h24', stroke: 1, w: 2 },
      { role: 'dial', k: 'light', d: ell(1044, 814, 9, 9) },
      { role: 'antenna', k: 'line', d: 'M1056 796 L1080 748', stroke: 1, w: 2 }
    ] });
    S.push({ group: 'us', fg: true, tf: kitTf(30, 120, .9), items: coupleBack() });
    B('blanket', 'M600 1000 C600 940 640 900 720 892 C800 886 880 890 940 900 C990 910 1000 950 996 1000 Z', 'red');
    B('blanketline', 'M640 960 L960 960 M660 930 L960 928', 'line', { stroke: 1, w: 2, op: .35 });
    B('bench', rect(520, 900, 600, 22), 'wood'); B('bench', rect(520, 934, 600, 22), 'wood');
    B('bench', rect(540, 900, 14, 120), 'wood'); B('bench', rect(1090, 900, 14, 120), 'wood');
    B('deck', rect(-100, 966, 1800, 80), 'wood', { shade: .6 });
    for (let x = -60; x < 1700; x += 90) B('plank', line([[x, 966], [x - 40, 1010]]), 'line', { stroke: 1, w: 1, op: .3 });
    return { S, label: 'Night on the main branch of the Chicago River from a tour boat, looking east: Marina City, AMA Plaza, the tall glass tower and the floodlit Wrigley Building on the left, the Jewelers Building, Mather Tower and London Guarantee Building on the right, bridges lit for Christmas, and two people under a blanket', jb: [1026, 780] };
  }

  /* ---- Easton, Pennsylvania: Centre Square and the Peace Candle ---- */
  function easton() {
    seed = 41; const S = [], A = addTo(S);
    A('sky', rect(-200, -100, 2000, 900), 'sky');
    for (let i = 0; i < 40; i++) A('star', ell(R() * 1600, 40 + R() * 260, .8 + R(), .8 + R()), 'star');
    // the hill behind the roofs, a church and a few far windows
    A('hillside', 'M-200 520 C-60 400 120 372 300 384 C480 396 560 350 700 356 C860 362 960 402 1120 380 C1290 356 1460 392 1800 372 V720 H-200Z', 'dark');
    for (let i = 0; i < 46; i++) { const hx = -150 + R() * 1900; A('window', rect(hx, 396 + R() * 70, 4, 5), 'light', { lit: 1 }); }
    A('steeple', 'M1000 420 V318 H1040 V420 Z', 'mid', { shade: .4 }); A('steeple', 'M994 320 L1020 226 L1046 320 Z', 'mid', { shade: .1 }); A('line', 'M1020 226 V204 M1012 212 H1028', 'line', { stroke: 1, w: 2.4 });
    A('window', 'M1012 372 V352 A8 8 0 0 1 1028 352 V372 Z', 'light', { lit: 1, big: 1, shop: 1 });
    const BR = ['#8d3b2e', '#7b3f33', '#9a4b35', '#d6c4a0', '#6f3a30', '#a5583d', '#3f5a4b', '#c9b48a'];
    let x = -130, cafe = null;
    while (x < 1730) {
      const w = 150 + R() * 110, h = 250 + R() * 170, top = 720 - h, c = BR[(R() * BR.length) | 0];
      A('bld', rect(x, top, w + 1, h + 10), 'brick', { c });
      A('cornice', rect(x - 4, top - 12, w + 8, 16), 'pale');
      A('snowcap', `M${f(x - 6)} ${f(top - 10)} ` + wavy(x - 6, x + w + 6, top - 15, 4, 18).replace(/^M/, 'L') + ` L${f(x + w + 6)} ${f(top - 10)}Z`, 'snow');
      const cols = Math.max(2, Math.round(w / 56)), rows = Math.max(2, Math.floor((h - 150) / 74)), gx = w / cols;
      for (let r = 0; r < rows; r++) for (let cI = 0; cI < cols; cI++) {
        const wx = x + gx * cI + gx * .28, ww = gx * .44, wy = top + 30 + r * 74, wh = 48;
        A('window', `M${f(wx)} ${f(wy + wh)} V${f(wy + ww / 2)} A${f(ww / 2)} ${f(ww / 2)} 0 0 1 ${f(wx + ww)} ${f(wy + ww / 2)} V${f(wy + wh)} Z`, 'light', { lit: R() < .55 });
        A('sill', line([[wx - 4, wy + wh + 2], [wx + ww + 4, wy + wh + 2]]), 'snow', { stroke: 1, w: 3 });
        if (R() < .14) A('wreath', `M${f(wx + ww / 2 - 7)} ${f(wy + 26)} a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0`, 'green', { stroke: 1, w: 4 });
      }
      A('shop', rect(x + 8, 604, w - 16, 116), 'dark', { shade: .9 });
      A('window', rect(x + 18, 620, w - 36, 88), 'light', { lit: 1, big: 1, shop: 1 });
      A('mullion', line([[x + w / 2, 620], [x + w / 2, 708]]), 'line', { stroke: 1, w: 3 });
      A('shelfline', `M${f(x + 22)} 648 H${f(x + w - 22)} M${f(x + 22)} 676 H${f(x + w - 22)}`, 'line', { stroke: 1, w: 2, op: .35 });
      for (let i = 0; i < 6; i++) { const bx = x + 26 + R() * (w - 56); A('goods', rect(bx, 632 + (i % 2) * 28, 6 + R() * 8, 14), 'dark', { op: .35 }); }
      if (R() < .5) { const px = x + 30 + R() * (w - 80); A('person', `M${f(px)} 708 V690 Q${f(px)} 676 ${f(px + 9)} 676 Q${f(px + 18)} 676 ${f(px + 18)} 690 V708 Z` + ell(px + 9, 668, 7, 8), 'dark', { op: .45 }); }
      A('awning', poly([[x + 4, 594], [x + w - 4, 594], [x + w + 6, 628], [x - 6, 628]]), cI(x) ? 'red' : 'green');
      for (let sx = x + 8; sx < x + w - 6; sx += 22) A('awnstripe', line([[sx, 596], [sx - 4, 626]]), 'pale', { stroke: 1, w: 7, op: .8 });
      A('garland', `M${f(x)} ${f(top + 6)} Q${f(x + w / 2)} ${f(top + 26)} ${f(x + w)} ${f(top + 6)}`, 'green', { stroke: 1, w: 5 });
      for (let i = 1; i < 6; i++) A('bulb', ell(x + w * i / 6, top + 6 + 20 * Math.sin(i / 6 * Math.PI) * .9, 2.6, 2.6), 'light');
      if (!cafe && x + w > 1200 && x < 1260) cafe = { x, w };
      x += w;
    }
    function cI(x) { return Math.round(x / 7) % 2 === 0; }
    A('plaza', rect(-200, 716, 2000, 400), 'snow');
    for (let i = 0; i < 18; i++) { const y = 740 + i * i * 1.1; A('cobble', line([[-200, y], [1800, y]]), 'line', { stroke: 1, w: 1, op: .12 }); }
    // the café with the jukebox glowing inside
    const jx = cafe ? cafe.x + cafe.w / 2 + 34 : 1290, jy = 706;
    S.push({ group: 'jukebox', items: [
      { role: 'jukebody', k: 'red', d: `M${f(jx - 20)} ${jy} V${jy - 42} A20 20 0 0 1 ${f(jx + 20)} ${jy - 42} V${jy}Z` },
      { role: 'juketube', k: 'light', d: `M${f(jx - 14)} ${jy - 4} V${jy - 42} A14 14 0 0 1 ${f(jx + 14)} ${jy - 42} V${jy - 4}`, stroke: 1, w: 3 },
      { role: 'jukegrille', k: 'dark', d: rect(jx - 10, jy - 22, 20, 16) },
      { role: 'jukewin', k: 'pale', d: ell(jx, jy - 40, 8, 6) }
    ] });
    // a market stall and two lamps
    A('stall', rect(110, 640, 280, 110), 'wood');
    A('stallroof', poly([[90, 650], [410, 650], [370, 590], [130, 590]]), 'red');
    for (let sx = 140; sx < 380; sx += 30) A('awnstripe', line([[sx, 592], [sx - 8, 648]]), 'pale', { stroke: 1, w: 9, op: .85 });
    A('counter', rect(100, 700, 300, 18), 'pale');
    [[150, 690], [200, 692], [330, 690]].forEach(([tx, ty]) => A('tree', poly([[tx - 16, ty], [tx + 16, ty], [tx, ty - 40]]), 'green'));
    for (let i = 0; i < 9; i++) A('bulb', ell(120 + i * 32, 654 + Math.sin(i / 8 * Math.PI) * 10, 3, 3), 'light');
    [470, 1110].forEach(lx => {
      A('glow', ell(lx, 520, 80, 80), 'glow', { cx: lx, cy: 520, r: 90 });
      A('lamppost', line([[lx, 760], [lx, 540]]), 'dark', { stroke: 1, w: 7 });
      A('lamphead', poly([[lx - 16, 540], [lx + 16, 540], [lx + 22, 500], [lx - 22, 500]]), 'dark');
      A('lamplight', poly([[lx - 12, 536], [lx + 12, 536], [lx + 16, 506], [lx - 16, 506]]), 'light');
      A('lampcap', poly([[lx - 26, 500], [lx + 26, 500], [lx, 480]]), 'dark');
      A('wreath', `M${lx - 14} 600 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0`, 'green', { stroke: 1, w: 6 });
    });
    // the Peace Candle
    const cx = 720;
    A('glow', ell(cx, 140, 240, 240), 'glow', { cx, cy: 140, r: 240, big: 1 });
    A('base', rect(cx - 96, 690, 192, 70), 'mid', { shade: .3 });
    A('steps', poly([[cx - 140, 760], [cx + 140, 760], [cx + 168, 792], [cx - 168, 792]]), 'mid', { shade: .15 });
    A('snowcap', `M${cx - 100} 692 Q${cx - 50} 680 ${cx} 690 T${cx + 100} 690 V700 H${cx - 100}Z`, 'snow');
    A('candle', rect(cx - 52, 196, 104, 498), 'pale');
    A('candleshade', rect(cx + 18, 196, 34, 498), 'mid', { shade: 0, op: .35 });
    A('drip', `M${cx - 54} 190 H${cx + 54} V214 Q${cx + 46} 236 ${cx + 38} 214 Q${cx + 28} 248 ${cx + 16} 214 Q${cx} 226 ${cx - 12} 214 Q${cx - 24} 244 ${cx - 34} 214 Q${cx - 44} 230 ${cx - 54} 214 Z`, 'pale');
    A('ribbon', rect(cx - 52, 600, 104, 26), 'red');
    A('bow', `M${cx} 613 L${cx - 26} 598 L${cx - 26} 628 Z M${cx} 613 L${cx + 26} 598 L${cx + 26} 628 Z`, 'red');
    A('bowknot', ell(cx, 613, 7, 7), 'red');
    A('wick', line([[cx, 190], [cx, 172]]), 'dark', { stroke: 1, w: 4 });
    A('flame', `M${cx} 70 C${cx + 18} 104 ${cx + 30} 128 ${cx + 24} 150 C${cx + 20} 172 ${cx + 8} 182 ${cx} 182 C${cx - 8} 182 ${cx - 20} 172 ${cx - 24} 150 C${cx - 30} 128 ${cx - 18} 104 ${cx} 70 Z`, 'light', { big: 1 });
    A('flamecore', `M${cx} 120 C${cx + 8} 136 ${cx + 12} 152 ${cx + 8} 164 C${cx + 4} 172 ${cx - 4} 172 ${cx - 8} 164 C${cx - 12} 152 ${cx - 8} 136 ${cx} 120 Z`, 'pale');
    // strings of lights from the candle to the roofs
    const swag = (x0, y0, x1, y1, sag, n) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag; A('wire', `M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}`, 'line', { stroke: 1, w: 1.8 }); for (let i = 1; i < n; i++) { const t = i / n, u = 1 - t; A('bulb', ell(u * u * x0 + 2 * t * u * mx + t * t * x1, u * u * y0 + 2 * t * u * my + t * t * y1 + 5, 4, 5), 'light'); } };
    swag(668, 356, 330, 330, 74, 11); swag(772, 356, 1190, 372, 84, 13); swag(330, 330, -160, 380, 70, 14); swag(1190, 372, 1760, 356, 84, 16);
    // people
    let into = S; const F = (d, c, o) => into.push(Object.assign({ role: 'fig', d, k: 'mid', c }, o || {})), at = (x, y, q, fl) => `translate(${f(x)} ${f(y)}) scale(${f(q * (fl || 1) * 100) / 100} ${f(q * 100) / 100})`;
    const person = (x, y, h, c, o) => {
      o = o || {}; const q = h / 100, t = at(x, y, q, o.flip), w = { t };
      F('M-13 -30 L-12 -3 H-3 L-3 -30 Z M3 -30 L3 -3 H13 L13 -30 Z', '#1b2230', w); F('M-10 -77 C-19 -62 -20 -42 -21 -25 Q0 -18 21 -25 C20 -43 19 -63 10 -77 Q0 -83 -10 -77 Z', c, w);
      if (o.book) { F('M-17 -68 C-24 -58 -20 -48 -6 -47 L-5 -54 C-12 -56 -12 -62 -10 -68 Z M17 -68 C24 -58 20 -48 6 -47 L5 -54 C12 -56 12 -62 10 -68 Z', c, w); F('M-11 -60 L0 -56 L11 -60 V-47 L0 -43 L-11 -47 Z', '#efe6d2', w); }
      F(ell(0, -90, 9.5, 10.5), o.back ? o.hair || '#2a1f18' : '#cfa184', w); if (!o.back) { F('M-10 -88 C-12 -104 12 -104 10 -88 C8 -96 -6 -97 -10 -88 Z', o.hair || '#2a1f18', w); into.push({ role: 'face', k: 'line', d: 'M-5 -91 q1.6 1.6 3.2 0 M2 -91 q1.6 1.6 3.2 0' + (o.sing ? '' : ' M-3 -85 q3 2.4 6 0'), stroke: 1, w: 1.3, t }); if (o.sing) F(ell(0, -84, 2, 2.6), '#5a2328', w); }
      if (o.hat) { F('M-11 -92 C-12 -108 12 -108 11 -92 Q0 -96 -11 -92 Z', o.hat, w); F(ell(0, -108, 3.6, 3.6), '#efe6d2', w); }
      F('M-11 -80 Q0 -73 11 -80 L11 -72 Q0 -65 -11 -72 Z M5 -72 L12 -50 L4 -49 L0 -70 Z', o.scarf || '#b3322e', w);
    };
    // the tree
    const TX = 1404, TY = 806; A('xtrunk', rect(TX - 11, TY - 30, 22, 32), 'wood');
    for (let i = 0; i < 6; i++) {
      const w = 104 - i * 15.5, yb = TY - 18 - i * 38, ht = 82 - i * 3; let d = `M${TX} ${f(yb - ht)} L${f(TX + w)} ${yb}`; const n = 6; for (let k = 1; k <= n; k++) { const x1 = TX + w - 2 * w * k / n, xm = x1 + w / n; d += ` Q${f(xm)} ${yb + 13} ${f(x1)} ${yb}`; } A('xtree', d + ' Z', 'green', { shade: i % 2 ? .2 : 0 });
      A('snowcap', `M${f(TX - w * .5)} ${f(yb - ht * .5)} Q${f(TX - w * .24)} ${f(yb - ht * .52)} ${f(TX - w * .12)} ${f(yb - ht * .84)} L${f(TX - w * .2)} ${f(yb - ht * .84)} Z`, 'snow');
      for (let k = 0; k < 6 - (i >> 1); k++) { const u = (k + .5) / (6 - (i >> 1)) * 2 - 1, bx = TX + u * w * .74, by = yb - 10 + (1 - u * u) * 6 - (i % 2) * 7; if ((k + i) % 3) A('bulb', ell(bx, by, 4, 4.6), 'light'); else F(ell(bx, by + 2, 6, 6), ['#b3322e', '#d9a441', '#4a6a9c'][(i + k) % 3]); }
    }
    A('xstar', `M${TX} ${TY - 326} l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2z`, 'light', { big: 1 });
    [[-92, 38, 28, '#b3322e', '#f2c14e'], [-48, 28, 38, '#4a6a9c', '#efe6d2'], [30, 40, 26, '#d9a441', '#b3322e'], [74, 28, 24, '#2f5d46', '#f2c14e']].forEach(([x, w, h, c, rb]) => { F(rect(TX + x, TY + 12 - h, w, h), c); A('fig', `M${TX + x + w / 2} ${TY + 12 - h} V${TY + 12}`, 'line', { stroke: 1, w: 4, c: rb }); });
    const own = (group, draw) => { into = []; draw(); S.push({ group, items: into }); into = S; };
    // carolers by the steps, two friends at the stall, a child and a snowman
    own('choir-0', () => person(500, 868, 112, '#8d3b2e', { hat: '#2f5d46', scarf: '#d9cfb8', book: 1, sing: 1 })); own('choir-1', () => person(552, 876, 120, '#2a3446', { hat: '#c9973f', hair: '#7a5233', book: 1, sing: 1 })); own('choir-2', () => person(602, 868, 106, '#4f7f64', { hat: '#b3322e', scarf: '#efe6d2', book: 1, sing: 1 }));
    person(420, 800, 100, '#d9cfb8', { back: 1 }); person(452, 804, 64, '#b3322e', { back: 1, hat: '#efe6d2', scarf: '#2f5d46' });
    const sx = 250, sy = 926; into = []; [[-30, 34], [-80, 25], [-119, 18]].forEach(([dy, q]) => { into.push({ role: 'snowball', k: 'snow', d: ell(sx, sy + dy, q, q * .95) }); into.push({ role: 'snowshade', k: 'mid', op: .4, d: `M${sx + q * .35} ${f(sy + dy - q * .86)} A${q} ${f(q * .95)} 0 0 1 ${sx + q * .35} ${f(sy + dy + q * .86)} A${f(q * 1.5)} ${f(q * 1.4)} 0 0 0 ${sx + q * .35} ${f(sy + dy - q * .86)} Z` }); });
    into.push({ role: 'line', k: 'line', stroke: 1, w: 3, d: `M${sx - 23} ${sy - 86} l-32 -24 M${sx - 44} ${sy - 101} l-4 -13 M${sx + 23} ${sy - 86} l33 -18 M${sx + 45} ${sy - 98} l6 -12` });
    F(ell(sx - 6, sy - 124, 2.2, 2.4) + ell(sx + 6, sy - 124, 2.2, 2.4) + ell(sx, sy - 88, 2.6, 2.6) + ell(sx, sy - 74, 2.6, 2.6) + ell(sx, sy - 38, 2.8, 2.8), '#14161c'); F(`M${sx} ${sy - 121} l20 6 -20 3z`, '#d97a2e'); F(`M${sx - 19} ${sy - 106} Q${sx} ${sy - 95} ${sx + 19} ${sy - 106} L${sx + 20} ${sy - 97} Q${sx} ${sy - 85} ${sx - 20} ${sy - 97} Z M${sx - 14} ${sy - 94} L${sx - 24} ${sy - 62} L${sx - 12} ${sy - 60} L${sx - 4} ${sy - 91} Z`, '#b3322e');
    F(`M${sx - 23} ${sy - 133} H${sx + 23} V${sy - 138} H${sx + 14} V${sy - 166} H${sx - 14} V${sy - 138} H${sx - 23} Z`, '#1b2230', { limb: ['hat', sx, sy - 133] }); F(rect(sx - 14, sy - 145, 28, 6), '#b3322e', { limb: ['hat', sx, sy - 133] }); S.push({ group: 'snowman', items: into }); into = S;
    person(176, 930, 78, '#4a6a9c', { hat: '#b3322e', scarf: '#d9a441' });
    // Pip on the stall's counter, where the biscuits are
    S.push({ group: 'pip', tf: kitTf(362 - 572 * .82, 700 - 640 * .82, .82), items: pipItems() }, { group: 'pipwalk', tf: 'translate(362 700) scale(.82)', items: walkItems('pip') });
    // the two of you, looking up at it
    S.push({ group: 'us', fg: true, tf: kitTf(372, 252, .78), items: coupleBack() });
    S.push({ group: 'miaou', fg: true, tf: kitTf(1182 - 1010 * .72, 962 - 996 * .72, .72), items: miaouItems() }, { group: 'miaouwalk', fg: true, tf: 'translate(1182 962) scale(.72)', items: walkItems('miaou') }, { group: 'fluffy', fg: true, tf: 'translate(960 314) scale(.66)', items: fluffyItems() });
    for (let i = 0; i < 120; i++) A('flake', ell(R() * 1600, R() * 1000, 1 + R() * 2.2, 1 + R() * 2.2), 'snow', { op: .85 });
    return { S, label: "Christmas night in Centre Square, Easton, Pennsylvania: the Peace Candle lit up among snowy brick buildings, a market stall, and two people looking up at it", jb: [jx, jy - 60] };
  }

  /* ---- home: a cozy bedroom with everyone ---- */
  function home() {
    seed = 51; const S = [], A = addTo(S);
    A('wall', rect(-200, -100, 2000, 870), 'mid', { shade: 0 });
    A('floor', rect(-200, 760, 2000, 400), 'wood');
    for (let y = 790; y < 1000; y += 34) A('plank', line([[-200, y], [1800, y]]), 'line', { stroke: 1, w: 1.2, op: .25 });
    A('skirting', rect(-200, 752, 2000, 14), 'pale', { op: .6 });
    // window with the snowy night outside
    A('wframe', rect(570, 92, 460, 388), 'pale');
    [[588, 110, 206, 168], [806, 110, 206, 168], [588, 290, 206, 172], [806, 290, 206, 172]].forEach(([x, y, w, h]) => A('night', rect(x, y, w, h), 'sky'));
    A('moon', ell(930, 170, 22, 22), 'moon', { big: 1 });
    A('roofs', 'M588 462 V400 L620 400 L640 380 L668 380 L668 410 L700 410 L720 372 L740 410 L790 410 L790 390 L830 390 L830 420 L860 420 L880 396 L900 420 L940 420 L940 384 L980 384 L980 410 L1012 410 V462 Z', 'dark', { shade: 1 });
    [[630, 420], [652, 396], [700, 430], [750, 425], [812, 432], [850, 430], [900, 436], [955, 400], [990, 425]].forEach(([wx, wy]) => A('window', rect(wx, wy, 6, 8), 'light', { lit: 1 }));
    for (let i = 0; i < 40; i++) A('flake', ell(590 + R() * 420, 112 + R() * 348, 1 + R() * 1.6, 1 + R() * 1.6), 'snow', { op: .9 });
    A('mullion', rect(794, 110, 12, 352), 'pale'); A('mullion', rect(588, 278, 424, 12), 'pale');
    A('sill', rect(552, 470, 496, 18), 'pale');
    A('glow', ell(800, 290, 300, 300), 'glow', { cx: 800, cy: 290, r: 300, cool: 1, big: 1 });
    S.push({ group: 'pip', tf: kitTf(975 - 572 * 1.1, 470 - 640 * 1.1, 1.1), items: pipItems() }, { group: 'pipwalk', tf: 'translate(975 470) scale(1.1)', items: walkItems('pip') });
    A('rod', line([[520, 76], [1080, 76]]), 'dark', { stroke: 1, w: 5 });
    A('curtain', 'M528 78 H600 C590 180 580 260 604 340 C620 420 600 500 616 560 H520 Z', 'red');
    A('curtain', 'M1072 78 H1000 C1010 180 1020 260 996 340 C980 420 1000 500 984 560 H1080 Z', 'red');
    A('wire', 'M520 84 Q800 150 1080 84', 'line', { stroke: 1, w: 1.4 });
    for (let i = 1; i < 14; i++) { const t = i / 14, x = 520 + 560 * t, y = 84 + 4 * 66 * t * (1 - t) * 1; A('glow', ell(x, y + 6, 16, 16), 'glow', { cx: x, cy: y + 6, r: 18 }); A('bulb', ell(x, y + 6, 4, 5), 'light'); }
    // wall shelf: manga, a plant, a photo
    A('glow', ell(262, 160, 90, 90), 'glow', { cx: 262, cy: 160, r: 95 });
    S.push({ group: 'lantern', items: [
      { role: 'lanternstring', k: 'line', d: 'M262 -20 V116', stroke: 1, w: 1.6 },
      { role: 'vlcap', k: 'wood', shade: .9, d: rect(250, 114, 24, 8) },
      { role: 'vlantern', k: 'red', d: 'M246 122 C214 136 210 178 246 198 L278 198 C314 178 310 136 278 122 Z' },
      { role: 'vlrib', k: 'light', d: 'M262 122 V198 M252 123 C240 145 240 175 252 197 M272 123 C284 145 284 175 272 197', stroke: 1, w: 1.3, op: .7 },
      { role: 'vlcap', k: 'wood', shade: .9, d: rect(250, 198, 24, 7) },
      { role: 'vltassel', k: 'red', d: 'M262 205 V214 M257 214 L256 238 M262 214 V240 M267 214 L268 238', stroke: 1, w: 2.2 }
    ] });
    A('shelf', rect(140, 330, 360, 12), 'wood');
    const SP = ['red', 'green', 'pale', 'mid', 'red', 'pale', 'green', 'red', 'mid', 'pale', 'red'];
    S.push({ group: 'books', items: SP.map((k, i) => ({ role: 'spine', k, shade: .3, d: rect(160 + i * 15, 262 + (i % 3) * 6, 13, 68 - (i % 3) * 6), limb: ['book-' + i, 160 + i * 15 + (i % 2 ? 13 : 0), 330] })) });
    S.push({ group: 'plant', items: [[420, 280, 20, 12, -30], [446, 274, 22, 12, 30], [432, 258, 14, 22, 0], [404, 268, 16, 9, -50], [462, 262, 15, 9, 50]].map(([lx, ly, rx, ry, a]) => ({ role: 'leaf', k: 'green', d: ell(lx, ly, rx, ry), t: `rotate(${a} ${lx} ${ly})`, limb: ['leaves', 435, 298] })).concat([{ role: 'pot', k: 'red', d: poly([[410, 330], [460, 330], [454, 296], [416, 296]]) }]) });
    A('photo', rect(340, 266, 50, 62), 'pale'); A('photoin', rect(346, 272, 38, 44), 'mid', { shade: .2 });
    A('snapcoat', 'M360 316 C360 303 364 299 370 299 C377 299 381 304 381 316 Z', 'mid'); A('snaptop', 'M349 316 C349 307 353 304 358 304 C364 304 367 308 367 316 Z', 'pale'); A('snaphair', 'M351 312 C349 300 351 292 358 292 C365 292 367 300 365 312 Z', 'dark'); A('snapface', 'M354 301 C354 296 362 296 362 301 C362 307 354 307 354 301 Z', 'pale'); A('snapface', ell(370, 293, 5, 6), 'pale'); A('snaphair', 'M364.4 291 C362 283 367 281.600 370 282 C375 281 378 286 375.600 291 C374 288 367 287.500 364.400 291 Z', 'dark'); A('snapheart', 'M364 284 C360.500 281 361.500 277.500 364 279.500 C366.500 277.500 367.500 281 364 284 Z', 'red');
    // a little framed Lisbon tram on the right wall
    A('poster', rect(1100, 140, 150, 200), 'pale'); A('posterin', rect(1112, 152, 126, 176), 'mid', { shade: .15 });
    A('tramline', 'M1118 298 H1232', 'line', { stroke: 1, w: 2 });
    S.push({ group: 'postertram', items: [{ role: 'tramline', k: 'line', d: 'M1175 250 L1167 226 L1188 218', stroke: 1, w: 2 }, { role: 'tram', k: 'light', big: 1, d: 'M1130 290 V258 Q1130 250 1138 250 H1212 Q1220 250 1220 258 V290 Z' }, { role: 'tramwin', k: 'dark', d: rect(1138, 258, 16, 13) + rect(1158, 258, 16, 13) + rect(1178, 258, 16, 13) + rect(1198, 258, 14, 13) }] });
    // the record player on its cabinet: our jukebox
    A('cabinet', rect(160, 600, 320, 190), 'wood', { shade: .4 });
    A('drawer', 'M176 660 H464 M176 724 H464 M310 660 V790', 'line', { stroke: 1, w: 2, op: .5 });
    A('knob', ell(296, 692, 4, 4) + ell(328, 692, 4, 4) + ell(296, 756, 4, 4) + ell(328, 756, 4, 4), 'light');
    [['red', -6], ['green', -2], ['pale', 3], ['mid', 7]].forEach(([k, a], i) => A('sleeve', rect(190 + i * 18, 790, 70, 74), k, { t: `rotate(${a} ${225 + i * 18} 864)`, shade: .2 }));
    S.push({ group: 'jukebox', items: [
      { role: 'ttbase', k: 'wood', shade: .85, d: rect(196, 566, 212, 36) },
      { role: 'record', k: 'dark', d: ell(282, 566, 70, 15) },
      { role: 'reclabel', k: 'red', d: ell(282, 566, 17, 3.8) },
      { role: 'arm', k: 'pale', d: 'M388 560 L382 546 L330 562', stroke: 1, w: 3.5 },
      { role: 'knob', k: 'light', d: ell(392, 590, 4, 4) }
    ] });
    // lamp
    A('glow', ell(430, 500, 260, 260), 'glow', { cx: 430, cy: 500, r: 260, big: 1 });
    A('lampbase', ell(430, 600, 24, 6), 'dark'); A('lampstem', line([[430, 600], [430, 520]]), 'dark', { stroke: 1, w: 4 });
    A('shade', poly([[394, 522], [466, 522], [452, 468], [408, 468]]), 'light', { big: 1 });
    A('phinglass', rect(446, 572, 22, 30), 'pale', { op: .55 });
    A('phinmilk', rect(447, 590, 20, 11), 'pale');
    A('phincoffee', rect(447, 578, 20, 12), 'wood', { shade: 1 });
    A('phin', 'M443 572 H471 L468 558 H446 Z', 'pale', { shade: .5 });
    A('phinlid', 'M447 558 H467 L465 552 H449 Z M455 552 h4 v-4 h-4 Z', 'pale', { shade: .6 });
    // bed
    A('headboard', 'M500 620 V452 Q500 430 522 430 H1238 Q1260 430 1260 452 V620 Z', 'wood', { shade: .1 });
    A('wire', 'M510 444 Q880 476 1250 444', 'line', { stroke: 1, w: 1.2 });
    for (let i = 1; i < 12; i++) { const t = i / 12, x = 510 + 740 * t, y = 444 + 4 * 32 * t * (1 - t); A('bulb', ell(x, y + 4, 3.5, 4.5), 'light'); }
    A('pillow', ell(640, 600, 100, 40), 'pale', { op: .95 }); A('pillow', ell(860, 596, 110, 42), 'pale', { op: .95 });
    // Jennie: headphones on, head on his shoulder
    const from = S.length;
    const JT = 'rotate(12 748 584)';
    A('jenhair', 'M705 542 C699 501 722 484 749 484 C779 484 801 502 795 545 C799 588 812 628 808 668 L690 668 C686 628 700 588 705 542 Z', 'hair', { t: JT });
    A('jsweater', 'M672 700 C668 648 684 610 718 602 L774 602 C804 610 816 648 812 700 Z', 'pale');
    A('jstripe', 'M678 642 H808', 'red', { stroke: 1, w: 9 }); A('jstripe', 'M676 660 H810', 'dark', { stroke: 1, w: 5 }); A('jstripe', 'M675 676 H811', 'red', { stroke: 1, w: 5 });
    A('jskin', rect(736, 570, 22, 36), 'skin', { t: JT });
    A('jskin', ell(748, 540, 33, 40), 'skin', { t: JT });
    A('jenhair', 'M713 546 C706 508 726 489 750 489 C776 489 792 508 785 546 C783 528 776 514 762 506 C750 520 728 524 713 546 Z', 'hair', { t: JT });
    A('jenhair', 'M714 534 C705 556 706 584 700 610 C693 636 688 658 692 690 C703 684 712 672 716 654 C722 628 719 602 720 578 C716 564 714 550 714 534 Z', 'hair', { t: JT });
    A('jenhair', 'M784 534 C793 556 792 584 798 610 C805 634 808 654 802 682 C792 676 784 664 781 648 C776 624 778 600 777 578 C781 564 784 550 784 534 Z', 'hair', { t: JT });
    A('sheen', 'M711 580 C709 610 700 636 700 668 M787 580 C789 608 796 630 796 658 M724 506 q10 -9 24 -10', 'line', { stroke: 1, w: 1.3, op: .7, t: JT });
    A('blush', ell(728, 556, 7, 4) + ell(770, 556, 7, 4), 'red', { t: JT, op: .45 });
    A('face', 'M733 544 q6 4 12 0 M753 544 q6 4 12 0 M742 562 q6 4 12 0', 'line', { stroke: 1, w: 2, t: JT });
    A('glasses', 'M729 544 a10 9 0 1 0 20 0 a10 9 0 1 0 -20 0 M751 544 a10 9 0 1 0 20 0 a10 9 0 1 0 -20 0 M749 542 h2', 'glass', { stroke: 1, w: 2, t: JT });
    A('phones', 'M708 534 C704 482 792 482 790 534', 'dark', { stroke: 1, w: 7, t: JT });
    A('phonecup', ell(708, 542, 10, 15) + ell(790, 542, 10, 15), 'green', { t: JT });
    // Thomas: reading manga, curls everywhere
    A('tsweater', 'M832 700 C826 636 842 596 876 588 L934 588 C968 596 984 636 978 700 Z', 'dark', { shade: .2 });
    A('skin', rect(893, 556, 24, 36), 'skin');
    A('skin', ell(866, 520, 7, 11) + ell(944, 520, 7, 11), 'skin');
    A('skin', ell(905, 515, 38, 45), 'skin');
    let tp = `M861 512`; for (let i = 0; i <= 12; i++) { const a = (180 + 180 * i / 12) * Math.PI / 180, x = 905 + 45 * Math.cos(a), y = 505 + 44 * Math.sin(a); if (i) { const am = (180 + 180 * (i - .5) / 12) * Math.PI / 180; tp += ` Q${f(905 + 56 * Math.cos(am))} ${f(505 + 55 * Math.sin(am))} ${f(x)} ${f(y)}`; } else tp += ` L${f(x)} ${f(y)}`; }
    A('thair', tp + ' L949 512 C944 492 928 484 905 486 C882 484 866 492 861 512 Z', 'hair');
    let cu = ''; [[880, 470], [900, 462], [922, 466], [940, 480], [870, 488], [892, 480], [916, 482], [934, 496]].forEach(([x, y]) => cu += `M${x} ${y} a4 4 0 1 1 6 2 a2.4 2.4 0 1 1 -3.4 -1.4 `);
    A('curl', cu, 'line', { stroke: 1, w: 1.3, op: .6 });
    A('face', 'M885 525 q6 3 12 0 M913 525 q6 3 12 0 M884 512 q7 -3 14 0 M912 512 q7 -3 14 0 M905 530 q4 9 -1 12 M897 549 q8 3 16 0', 'line', { stroke: 1, w: 2 });
    A('tsweater', 'M842 606 C826 636 838 660 872 656 L878 636 C862 636 858 622 862 610 Z', 'dark', { shade: .3 });
    A('tsweater', 'M968 606 C984 636 972 660 938 656 L932 636 C948 636 952 622 948 610 Z', 'dark', { shade: .3 });
    A('manga', rect(868, 590, 74, 96), 'red', { t: 'rotate(-4 905 638)' });
    A('mangatitle', rect(874, 600, 62, 14), 'pale', { t: 'rotate(-4 905 638)' });
    A('mangaart', ell(905, 648, 17, 17), 'pale', { t: 'rotate(-4 905 638)' });
    A('face', 'M898 646 h4 M908 646 h4 M900 656 q5 3 10 0', 'line', { stroke: 1, w: 1.6, t: 'rotate(-4 905 638)' });
    A('skin', ell(868, 646, 9, 11) + ell(942, 642, 9, 11), 'skin');
    // the two of them as one figure, with heads that can nod and a book that can turn its page
    S.push({ group: 'us', items: S.splice(from).map(q => { const r = q.role, j = /^rotate\(12/.test(q.t || ''), hand = r === 'skin' && /646|642/.test(q.d); return j ? { ...q, limb: ['jhead', 752, 606] } : /^manga/.test(r) || (r === 'face' && /^rotate\(-4/.test(q.t || '')) || hand ? { ...q, limb: ['manga', 905, 690] } : ['skin', 'thair', 'curl', 'face'].includes(r) ? { ...q, limb: ['thead', 905, 580] } : q; }) });
    // blanket over their laps, Mr Miaou on top
    A('blanket', 'M470 712 C520 664 640 652 800 662 C960 652 1180 662 1290 704 L1300 806 L462 806 Z', 'red', { shade: .3 });
    A('blanketline', 'M520 730 C640 700 760 704 880 712 M560 770 C700 744 860 750 1000 760 M900 690 C1000 684 1120 690 1220 712', 'line', { stroke: 1, w: 2, op: .3 });
    A('bedframe', rect(456, 800, 852, 40), 'wood', { shade: .7 });
    S.push({ group: 'miaou', tf: kitTf(1140 - 1010 * .72, 712 - 996 * .72, .72), items: miaouItems() }, { group: 'miaouwalk', tf: 'translate(1140 712) scale(.72)', items: walkItems('miaou') });
    // the guitar, leaning on the wall by the bed
    const GT = 'translate(1384 556) rotate(-8) scale(.88)', G = (role, d, k, o) => A(role, d, k, Object.assign({ t: GT }, o || {}));
    G('gneck', 'M-9 -26 L9 -26 L7 -262 L-7 -262 Z', 'wood', { shade: .9 });
    G('gboard', 'M-7 -26 L7 -26 L5.5 -262 L-5.5 -262 Z', 'dark');
    G('gfret', [40, 76, 108, 138, 165, 190, 212, 232].map(y => `M-6.5 ${-262 + y * .98}H6.5`).join(''), 'pale', { stroke: 1, w: 1, op: .7 });
    G('gdot', ell(0, -262 + 92, 1.6, 1.6) + ell(0, -262 + 151, 1.6, 1.6) + ell(0, -262 + 200, 1.6, 1.6), 'pale');
    G('ghead', 'M-9 -262 L9 -262 L13 -312 Q0 -322 -13 -312 Z', 'wood', { shade: .9 });
    G('gpeg', [-270, -285, -300].map(y => ell(-17, y, 4, 3) + ell(17, y, 4, 3)).join(''), 'pale');
    G('guitar', 'M0 -34 C30 -34 54 -20 54 8 C54 32 40 48 42 64 C44 82 72 96 72 134 C72 174 40 194 0 194 C-40 194 -72 174 -72 134 C-72 96 -44 82 -42 64 C-40 48 -54 32 -54 8 C-54 -20 -30 -34 0 -34 Z', 'wood');
    G('gbinding', 'M0 -29 C27 -29 49 -17 49 8 C49 31 36 47 37 64 C39 84 67 98 67 134 C67 170 37 189 0 189 C-37 189 -67 170 -67 134 C-67 98 -39 84 -37 64 C-36 47 -49 31 -49 8 C-49 -17 -27 -29 0 -29 Z', 'pale', { stroke: 1, w: 2, op: .55 });
    G('gguard', 'M12 66 C26 60 40 70 38 88 C35 101 18 100 12 86 Z', 'dark', { op: .7 });
    G('grosette', ell(0, 52, 23, 23) + ell(0, 52, 26, 26), 'pale', { stroke: 1, w: 1.4, op: .7 });
    G('ghole', ell(0, 52, 18, 18), 'dark');
    G('gbridge', 'M-24 138 Q0 132 24 138 L24 148 Q0 152 -24 148 Z', 'dark');
    G('gsaddle', 'M-12 140 H12', 'pale', { stroke: 1, w: 1.6 });
    G('strings', Array.from({ length: 6 }, (_, i) => `M${f(-7 + i * 2.8)} 142 L${f(-5 + i * 2)} -262`).join(''), 'pale', { stroke: 1, w: .7, op: .8 });
    // rug and Fluffy
    A('glow', ell(1520, 620, 140, 140), 'glow', { cx: 1520, cy: 620, r: 150 });
    A('xtree', poly([[1450, 740], [1590, 740], [1520, 600]]), 'green'); A('xtree', poly([[1462, 660], [1578, 660], [1520, 540]]), 'green'); A('xtree', poly([[1476, 590], [1564, 590], [1520, 482]]), 'green');
    A('xtrunk', rect(1510, 740, 20, 24), 'wood');
    A('xstar', 'M1520 462 l6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1z', 'light', { big: 1 });
    [[1490, 700, 'red'], [1548, 690, 'light'], [1520, 640, 'red'], [1500, 620, 'light'], [1545, 600, 'red'], [1512, 560, 'light'], [1532, 530, 'red'], [1475, 725, 'light'], [1565, 726, 'red']].forEach(([ox, oy, k]) => A('ornament', ell(ox, oy, 6, 6), k));
    S.push({ group: 'gifts', items: [{ role: 'present', k: 'red', d: rect(1440, 744, 56, 40), limb: ['gift-a', 1468, 784] }, { role: 'ribbon', k: 'light', d: 'M1468 744 V784 M1440 762 H1496', stroke: 1, w: 4, limb: ['gift-a', 1468, 784] }, { role: 'present', k: 'pale', d: rect(1530, 750, 48, 34), limb: ['gift-b', 1554, 784] }, { role: 'ribbon', k: 'light', d: 'M1554 750 V784 M1530 766 H1578', stroke: 1, w: 4, limb: ['gift-b', 1554, 784] }] });
    A('rug', ell(760, 912, 380, 74), 'red', { shade: .5 });
    A('rugin', ell(760, 912, 330, 56), 'pale', { op: .25 });
    S.push({ group: 'fluffy', tf: 'translate(130 -40)', items: fluffyItems() });
    A('mug', rect(1050, 880, 26, 28), 'pale'); A('mughandle', 'M1076 886 q11 0 11 8 q0 8 -11 8', 'pale', { stroke: 1, w: 3 });
    return { S, label: 'A cozy bedroom at night: snow outside the window, a record player, a guitar, Thomas reading manga while Jennie listens to music, with Pip on the windowsill, Mr Miaou on the bed and Fluffy on the rug', jb: [282, 520] };
  }

  /* ---- a flat, print-like renderer with themes ---- */
  function flat(host, scene, T) {
    const svg = baseSvg(host, T.cls, scene.label); svg._S = scene.S;
    svg.innerHTML = `<defs>${T.defs || ''}
      <filter id="${T.cls}-blur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${T.blur || 16}"/></filter>
      <filter id="${T.cls}-carve" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="${T.carveFreq || .05}" numOctaves="2" seed="6"/><feDisplacementMap in="SourceGraphic" scale="${T.carve || 0}"/></filter>
      <filter id="${T.cls}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 -.9 .6"/></filter>
    </defs>`;
    el('rect', { x: -200, y: -100, width: 2000, height: 1200, fill: T.bg }, svg);
    const art = el('g', T.carve ? { filter: `url(#${T.cls}-carve)` } : {}, svg);
    const col = s => {
      let c = T.c[s.role];
      if (typeof c === 'function') c = c(s);
      if (c == null && s.role === 'window') c = s.lit ? T.k.light : T.k.unlit;
      if (c == null && s.k === 'glow') c = s.cool ? (T.k.cool || T.k.glow) : T.k.glow;
      if (c == null) c = T.k[s.k];
      if (c == null) c = s.stroke ? T.k.line : T.k.mid;
      if (s.fog && T.fog && typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) c = mix(c, T.fog[0], s.fog * T.fog[1]);
      return c;
    };
    const NOKEY = new Set(['sky', 'star', 'glow', 'water', 'light', 'moon']);
    function shape(s, g) {
      if (s.k === 'glow') {
        const c = col(s);
        if (T.glow === 'blur') el('circle', { cx: s.cx, cy: s.cy, r: f(s.r * .6), fill: c, opacity: s.big ? .42 : .6, filter: `url(#${T.cls}-blur)` }, g);
        else if (T.glow === 'rings') { if (s.cool) return; [1, .7, .45].forEach((q, i) => el('circle', { cx: s.cx, cy: s.cy, r: f(s.r * q), fill: c, opacity: (s.big ? [.04, .06, .08] : [.08, .1, .14])[i] }, g)); }
        else if (T.glow === 'burst' && s.big) { let d = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r0 = s.r * .25, r1 = s.r * (.45 + (i % 2) * .2); d += `M${f(s.cx + Math.cos(a) * r0)} ${f(s.cy + Math.sin(a) * r0)}L${f(s.cx + Math.cos(a) * r1)} ${f(s.cy + Math.sin(a) * r1)}`; } el('path', { d, stroke: T.key || '#111', 'stroke-width': 1, opacity: .35 }, g); }
        return;
      }
      if (s.stroke) { el('path', { d: s.d, fill: 'none', stroke: col(s), 'stroke-width': s.w || 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: s.op, transform: s.t }, g); return; }
      const small = s.role === 'window' || s.role === 'star' || s.role === 'bulb' || s.role === 'flake';
      el('path', { class: s.role === 'flake' ? 'fk' : /^flame/.test(s.role) ? 'fl' : null, d: s.d, fill: col(s), opacity: s.op, 'fill-opacity': T.alpha && s.k !== 'light' && s.k !== 'sky' ? T.alpha : null, filter: T.shadow && !small && s.k !== 'sky' && s.role !== 'wall' && s.role !== 'floor' ? 'url(#paper-sh)' : null, transform: (T.offset && !small ? 'translate(1.5 1) ' : '') + (s.t || '') || null }, g);
      if (T.lightGlow && s.k === 'light' && (s.big || s.role === 'bulb' || s.role === 'lamplight')) el('path', { d: s.d, fill: col(s), opacity: .55, filter: `url(#${T.cls}-blur)`, transform: s.t }, g);
      if (T.key && !NOKEY.has(s.k) && !(small && !T.keySmall)) el('path', { class: s.role === 'flamecore' ? 'fl' : null, d: s.d, fill: 'none', stroke: T.key, 'stroke-width': T.kw ? T.kw(s) : 1.4, 'stroke-linejoin': 'round', opacity: T.keyOp, transform: s.t }, g);
      else if (T.key && s.k === 'light' && (s.big || s.shop)) el('path', { class: s.role === 'flame' ? 'fl' : null, d: s.d, fill: 'none', stroke: T.key, 'stroke-width': 1.6, transform: s.t }, g);
    }
    scene.S.forEach(s => {
      if (s.group) { const g = el('g', { 'data-cat': s.group, class: s.group === 'us' ? '' : 'cat', transform: s.tf }, art); kit(s.items, g, shape); }
      else shape(s, art);
    });
    if (T.after) T.after(svg, scene);
    if (T.grain) el('rect', { x: -200, y: -100, width: 2000, height: 1200, filter: `url(#${T.cls}-grain)`, style: 'mix-blend-mode:multiply', opacity: T.grain, 'pointer-events': 'none' }, svg);
    return svg;
  }
  const txt = (svg, x, y, t, a) => { const n = el('text', Object.assign({ x, y }, a), svg); n.textContent = t; return n; };
  // character colours shared by every flat theme
  const chars = p => ({
    tcoat: p.coat, jencoat: p.jcoat, scarf: p.red, skin: p.skin, jskin: p.jskin || p.skin, jenhair: p.hair, thair: p.thair || p.hair, sheen: p.sheen, curl: p.sheen,
    pip: p.pip, piptail: s => s.w > 8 ? p.miaou : p.pip, pipstripe: p.pipline, collar: p.green, miaou: p.miaou, stripe: p.miaouline, face: p.line, mouth: p.mouth || p.line,
    hat: p.red, hattrim: p.white, dog: p.dog, dogwhite: p.white, dogdark: p.line, dogline: p.dogline, dogeye: p.line,
    tcoat2: /^#/.test(p.coat) ? mix(p.coat, '#000000', .28) : p.coat, cuff: p.white, coatline: /^#/.test(p.coat) ? mix(p.coat, '#000000', .45) : p.line, jencoatline: /^#/.test(p.jcoat) ? mix(p.jcoat, '#000000', .25) : p.line, scarfline: /^#/.test(p.red) ? mix(p.red, '#000000', .35) : p.line,
    tsweater: p.coat, jsweater: p.white, glasses: p.glass, phones: p.line, phonecup: p.green, manga: p.red, mangatitle: p.white, mangaart: p.white
  });

  const THEMES = {
    deco: {
      cls: 'deco', bg: '#0e1a36', glow: 'rings', grain: .32, fog: ['#6d5f9e', .62],
      defs: `<linearGradient id="deco-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="470"><stop offset="0" stop-color="#0c1733"/><stop offset=".34" stop-color="#0c1733"/><stop offset=".34" stop-color="#14244c"/><stop offset=".58" stop-color="#14244c"/><stop offset=".58" stop-color="#22336a"/><stop offset=".76" stop-color="#22336a"/><stop offset=".76" stop-color="#433f80"/><stop offset=".9" stop-color="#433f80"/><stop offset=".9" stop-color="#a45d78"/><stop offset="1" stop-color="#d98a6f"/></linearGradient>
        <linearGradient id="deco-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3f7a"/><stop offset=".25" stop-color="#1b2a5a"/><stop offset="1" stop-color="#0b1630"/></linearGradient>`,
      k: { sky: 'url(#deco-sky)', star: '#f3e6c4', moon: '#f3e6c4', glow: '#ffcf6e', cool: '#8a7fd0', light: '#ffd27a', unlit: '#182958', dark: '#0b1630', mid: '#22376c', pale: '#ead9b8', water: 'url(#deco-water)', line: '#e9d6b0', red: '#c4453c', green: '#2e7a5a', wood: '#7a4a2e', hair: '#17110e', skin: '#d6a685', snow: '#f1e7d4' },
      c: Object.assign(chars({ coat: '#1d2c58', jcoat: '#ead9b8', red: '#c4453c', skin: '#d6a685', hair: '#17110e', thair: '#2c1f17', sheen: '#3a2e2a', pip: '#5a4636', pipline: '#2c2119', green: '#2e7a5a', miaou: '#7c766d', miaouline: '#45403a', line: '#0b1630', white: '#ead9b8', dog: '#c0834a', dogline: '#7a4c26', glass: '#e9d6b0' }), {
        far: '#0b1630', cloud: '#2c3a78', cornice: s => mix('#4a5f9e', '#2a3a70', s.shade), window: s => s.lit ? (s.warm ? '#ffd27a' : '#fff0c4') : undefined, valance: s => s.k === 'red' ? '#b8403a' : '#ead9b8', valanceline: '#c9a25a', poleline: '#e9c77a', gunline: '#e9c77a', cside: s => mix('#2b4382', '#0f1d40', s.shade), bank: '#16264f', marina: '#cfc1a2', marinapark: '#7d7660', clockblock: '#f2ead8', clockface: '#ffd27a', ama: '#0a0f22', amagrid: '#3a4672', glass: s => mix('#3f63a8', '#2a4686', s.shade * 4), glassedge: '#ffd27a', glassfacet: '#0b1630', carlight: '#ffcf9a', mather: s => s.k === 'pale' ? (s.shade > .4 ? '#b9a47c' : '#c9b48a') : '#24396f', wrigley: '#f4ecda', tribune: '#cdbf9f', jewel: s => mix('#2f4a8e', '#1c2f66', s.shade * 3), london: '#d8c8a6', column: '#8c7a58', aon: '#e7e0cf', aonline: '#9a9282', pru: '#1c2d60', spire: '#ffd27a', wheel: '#ffd27a', dome: '#e9c77a', bridge: '#9b3a34', bhouse: '#d9ccb0', broof: '#7a2c28', canopy: '#08122a', canopyedge: '#c9a25a', pole: '#141f40', rail: '#e9c77a', gunwale: '#4a2c22', bench: '#7a4a2e', deck: '#3a2218', blanket: '#b8403a', radio: '#2e7a5a', dial: '#ffd27a', roofline: '#0b1630', ripple: '#c9b8ff', refl: '#ffd27a', truss: '#5a1f1c', wreath: '#2e7a5a', lamppost: '#0b1630', bankline: '#ead9b8'
      }),
      after(svg) {
        chrome(svg, (g, x0, y0, x1, y1) => {
          // the canopy band is y 0..62; when the top is cropped the titles sit on the valance's dark band instead
          const ty = Math.max(46, y0 + 40);
          if (x1 - x0 >= 1280) txt(g, x0 + 90, ty, 'CHICAGO', { 'font-family': "Limelight, 'Poiret One', serif", 'font-size': 40, 'letter-spacing': 14, fill: '#e9c77a', style: 'paint-order:stroke', stroke: '#08122a', 'stroke-width': 6 });
          if (x1 - x0 >= 1280) txt(g, x1 - 90, ty - 2, 'ON THE RIVER  ·  DECEMBER', { 'text-anchor': 'end', 'font-family': "'Poiret One', sans-serif", 'font-size': 15, 'letter-spacing': 6, fill: '#e9d6b0', opacity: .85, style: 'paint-order:stroke', stroke: '#08122a', 'stroke-width': 4 });
          el('rect', { x: f(x0 + 14), y: f(y0 + 14), width: f(x1 - x0 - 28), height: f(y1 - y0 - 28), fill: 'none', stroke: '#e9c77a', 'stroke-width': 2, opacity: .7 }, g);
        });
      }
    },
    card: {
      cls: 'card', bg: '#efe6d2', glow: 'rings', grain: .5, carve: 2.2, offset: 1, key: '#14161c', kw: s => s.role === 'window' ? .6 : ['bld', 'candle', 'base', 'steps', 'stall', 'stallroof', 'xtree'].includes(s.role) ? 2 : s.role === 'snowshade' ? 0 : s.role === 'fig' || s.group ? 1.2 : 1.5,
      k: { sky: '#1c2738', star: '#efe6d2', moon: '#efe6d2', glow: '#f6d98a', light: '#f2c14e', unlit: '#25303f', dark: '#1c2738', mid: '#5c6672', pale: '#efe6d2', water: '#2c3b52', line: '#14161c', red: '#b3322e', green: '#2f5d46', wood: '#7a5233', hair: '#16120f', skin: '#cfa184', snow: '#f6f0e2', brick: '#8d3b2e' },
      c: Object.assign(chars({ coat: '#2a3446', jcoat: '#d9cfb8', red: '#b3322e', skin: '#cfa184', hair: '#16120f', thair: '#2a1f18', sheen: '#3a3330', pip: '#5a4636', pipline: '#2c2119', green: '#2f5d46', miaou: '#7c766d', miaouline: '#45403a', line: '#14161c', white: '#efe6d2', dog: '#b4783f', dogline: '#7a4c26', glass: '#d9cfb8' }), {
        fig: s => mix(s.c, '#1c2738', .12), hillside: '#1a2433', steeple: s => s.shade > .2 ? '#6b7180' : '#3a4658', snowball: '#f6f0e2', snowshade: '#8f98b0',
        bld: s => mix(s.c, '#1c2738', .32), shop: '#1c2738', window: s => s.shop ? '#e9b453' : undefined, candle: '#f3ead6', candleshade: '#9aa0a8', flamecore: '#fbefc4', base: '#6f7781', steps: '#8b929b', plaza: '#e9e2d2', snowcap: '#f6f0e2', flake: '#f6f0e2', sill: '#f6f0e2', awnstripe: '#efe6d2', cornice: '#d8ccb2', cobble: '#14161c', counter: '#d8ccb2'
      }),
      after(svg) {
        chrome(svg, (g, x0, y0, x1, y1) => {
          if (x1 - x0 >= 1280) txt(g, x0 + 70, y0 + 92, 'Christmas in Easton', { 'font-family': "'IM Fell English', Georgia, serif", 'font-style': 'italic', 'font-size': 46, fill: '#efe6d2' });
          if (x1 - x0 >= 1280) txt(g, x0 + 74, y0 + 124, 'Centre Square  ·  the Peace Candle', { 'font-family': "'IM Fell English', Georgia, serif", 'font-size': 19, fill: '#efe6d2', opacity: .85, 'letter-spacing': 1 });
          el('rect', { x: f(x0 + 18), y: f(y0 + 18), width: f(x1 - x0 - 36), height: f(y1 - y0 - 36), fill: 'none', stroke: '#efe6d2', 'stroke-width': 10 }, g);
          el('rect', { x: f(x0 + 30), y: f(y0 + 30), width: f(x1 - x0 - 60), height: f(y1 - y0 - 60), fill: 'none', stroke: '#14161c', 'stroke-width': 2 }, g);
        });
      }
    },
    paper: {
      cls: 'paper', bg: '#e9dcc8', glow: 'blur', blur: 24, grain: .45, shadow: 1, lightGlow: 1,
      defs: `<filter id="paper-sh" x="-15%" y="-15%" width="130%" height="140%"><feDropShadow dx="0" dy="3.5" stdDeviation="3" flood-color="#1e140e" flood-opacity=".38"/></filter>
        <linearGradient id="paper-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2b48"/><stop offset="1" stop-color="#3f5680"/></linearGradient>
        <radialGradient id="paper-warm" cx="430" cy="520" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc77a" stop-opacity=".3"/><stop offset=".6" stop-color="#ff9a5a" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <radialGradient id="paper-vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#1e140e" stop-opacity="0"/><stop offset="1" stop-color="#1e140e" stop-opacity=".45"/></radialGradient>`,
      k: { sky: 'url(#paper-night)', star: '#fff1d0', moon: '#f7ecd2', glow: '#ffc36e', cool: '#8fa6d8', light: '#ffd98a', unlit: '#22324f', dark: '#273a56', mid: '#3e5566', pale: '#efe3cf', water: '#3e5566', line: '#2a1c14', red: '#c4643f', green: '#6f9470', wood: '#8a5a3c', hair: '#221a18', skin: '#f0c4a3', snow: '#f7f1e6' },
      c: Object.assign(chars({ coat: '#273a56', jcoat: '#efe3cf', red: '#c4643f', skin: '#f0c4a3', jskin: '#dba886', hair: '#120e10', thair: '#3b2a22', sheen: '#3b302c', pip: '#7a5a42', pipline: '#3b2a1e', green: '#6f9470', miaou: '#8f8a84', miaouline: '#5a554f', line: '#2a1c14', white: '#f7efe2', dog: '#c98a4c', dogline: '#8a5a30', glass: '#e8a6b4' }), {
        snapcoat: '#2f4a5c', snaptop: '#f3e6d2', snaphair: '#2a1c14', snapface: '#e6b48e', snapheart: '#c4453c', wall: '#3e5566', floor: '#8a5a3c', plank: '#6a4329', skirting: '#efe3cf', wframe: '#efe3cf', mullion: '#efe3cf', sill: '#efe3cf', roofs: '#16203a', curtain: '#c4643f', rod: '#2a1c14', shelf: '#8a5a3c', spine: s => ({ red: '#c4643f', green: '#6f9470', pale: '#efe3cf', mid: '#d9a441' })[s.k], cabinet: '#9a6a48', sleeve: s => ({ red: '#c4643f', green: '#6f9470', pale: '#efe3cf', mid: '#d9a441' })[s.k], ttbase: '#3b2a22', record: '#1a1412', reclabel: '#d9a441', arm: '#efe3cf', headboard: '#8a5a3c', pillow: '#f7efe2', blanket: '#d9a441', blanketline: '#a8782a', bedframe: '#6a4329', rug: '#b85a3a', rugin: '#efe3cf', guitar: '#d08a4c', gneck: '#3b2a22', ghead: '#3b2a22', ghole: '#221a18', gbridge: '#221a18', strings: '#f7efe2', poster: '#efe3cf', posterin: '#8fb0c8', tram: '#d9a441', tramwin: '#3e5566', shade: '#ffd98a', mug: '#f7efe2', mughandle: '#f7efe2', photo: '#f7efe2', photoin: '#8fb0c8', drawer: '#6a4329', blush: '#e08a7a', leaf: '#6f9470', pot: '#c4643f', jstripe: s => s.k === 'red' ? '#b8443a' : '#273a56', knob: '#ffd98a', gboard: '#2e211b', gfret: '#d9c7a0', gdot: '#efe3cf', gpeg: '#e8d9b8', gbinding: '#f3e6cc', grosette: '#f3e6cc', gguard: '#5a3420', gsaddle: '#efe3cf', guitar: '#d6914f', gneck: '#6a4329', ghead: '#6a4329', ghole: '#1e1512', gbridge: '#3b2a22', strings: '#f3ead8', vlantern: '#c8433a', vlrib: '#ffd98a', vlcap: '#3b2a22', vltassel: '#c8433a', lanternstring: '#2a1c14', phin: '#b9b6b0', phinlid: '#a19d96', phinglass: '#dfe8ec', phinmilk: '#efe0c4', phincoffee: '#4a2e22', xtree: '#4f7a55', xtrunk: '#6a4329', present: s => s.k === 'red' ? '#c4643f' : '#efe3cf', ribbon: '#d9a441', ornament: s => s.k === 'red' ? '#c4643f' : '#ffd98a', xstar: '#ffd98a'
      }),
      after(svg) {
        el('rect', { x: -200, y: -100, width: 2000, height: 1200, fill: 'url(#paper-warm)', style: 'mix-blend-mode:screen', 'pointer-events': 'none' }, svg);
        chrome(svg, (g, x0, y0, x1, y1) => el('rect', { x: f(x0), y: f(y0), width: f(x1 - x0), height: f(y1 - y0), fill: 'url(#paper-vig)' }, g));
      }
    },
    water: {
      cls: 'water', bg: '#f6f1e7', glow: 'blur', blur: 30, grain: .55, carve: 3, carveFreq: .018, key: '#3d3734', keyOp: .5, kw: s => ['skin', 'jskin', 'jenhair', 'thair', 'tsweater', 'jsweater'].includes(s.role) ? 1.1 : .8, lightGlow: 1,
      defs: `<linearGradient id="water-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3f7a"/><stop offset="1" stop-color="#7d8fc2"/></linearGradient>
        <filter id="water-gran" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .2  0 0 0 0 .3  0 0 0 -1.4 .9"/></filter>
        <radialGradient id="water-warm" cx="430" cy="520" r="700" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd08a" stop-opacity=".45"/><stop offset=".6" stop-color="#ffb07a" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`,
      k: { sky: 'url(#water-night)', star: '#fff6dd', moon: '#fff6dd', glow: '#ffcc80', cool: '#9fb2e6', light: '#ffd98a', unlit: '#33427a', dark: '#3a3f6a', mid: '#5d6a9c', pale: '#f3e6d8', water: '#5d6a9c', line: '#3d3734', red: '#d0736a', green: '#7aa58a', wood: '#a8735a', hair: '#2a2430', skin: '#f2cdb0', snow: '#fbf8f2' },
      c: Object.assign(chars({ coat: '#3f4f86', jcoat: '#f3e6d8', red: '#d0736a', skin: '#f2cdb0', jskin: '#e0b08c', hair: '#15111b', thair: '#4a3428', sheen: '#5a4a60', pip: '#8a6a52', pipline: '#4a3628', green: '#7aa58a', miaou: '#9c968f', miaouline: '#6a645e', line: '#3d3734', white: '#fbf3ea', dog: '#d79a5c', dogline: '#9a6a3a', glass: '#e8a6b4' }), {
        snapcoat: '#3b4d86', snaptop: '#f0e2d4', snaphair: '#2b211d', snapface: '#e8b999', snapheart: '#d9696a', wall: '#56639a', floor: '#9a7464', plank: '#7a5848', skirting: '#f3e6d8', wframe: '#f3e6d8', mullion: '#f3e6d8', sill: '#f3e6d8', night: 'url(#water-night)', roofs: '#232a52', curtain: '#c96f72', rod: '#3d3734', shelf: '#a8735a', spine: s => ({ red: '#d0736a', green: '#7aa58a', pale: '#f3e6d8', mid: '#e0b45a' })[s.k], cabinet: '#a8735a', sleeve: s => ({ red: '#d0736a', green: '#7aa58a', pale: '#f3e6d8', mid: '#e0b45a' })[s.k], ttbase: '#4a3a34', record: '#26222a', reclabel: '#e0b45a', arm: '#f3e6d8', headboard: '#9a6a52', pillow: '#fbf3ea', blanket: '#e7a59a', blanketline: '#b86e66', bedframe: '#7a5848', rug: '#c96f72', rugin: '#fbf3ea', guitar: '#d9965a', gneck: '#4a3428', ghead: '#4a3428', ghole: '#2a2024', gbridge: '#2a2024', strings: '#fbf3ea', poster: '#f3e6d8', posterin: '#9fb2e6', tram: '#e8b84a', tramwin: '#56639a', shade: '#ffd98a', mug: '#fbf3ea', mughandle: '#fbf3ea', photo: '#fbf3ea', photoin: '#9fb2e6', drawer: '#7a5848', blush: '#e88a8a', leaf: '#7aa58a', pot: '#d0736a', jstripe: s => s.k === 'red' ? '#c4505a' : '#3f4f86', knob: '#ffd98a', gboard: '#3a2a26', gfret: '#e6d6b8', gdot: '#fbf3ea', gpeg: '#efe0c4', gbinding: '#fbefd9', grosette: '#fbefd9', gguard: '#6a3e2a', gsaddle: '#fbf3ea', guitar: '#df9b5c', gneck: '#6e4a36', ghead: '#6e4a36', ghole: '#2a2024', gbridge: '#4a3428', strings: '#fbf3ea', vlantern: '#d35a4e', vlrib: '#ffe0a0', vlcap: '#4a3428', vltassel: '#d35a4e', lanternstring: '#3d3734', phin: '#c4c1bb', phinlid: '#aca8a1', phinglass: '#e6eef2', phinmilk: '#f3e6cc', phincoffee: '#5a3a2c', xtree: '#5f8f6f', xtrunk: '#7a5848', present: s => s.k === 'red' ? '#d0736a' : '#f3e6d8', ribbon: '#e0b45a', ornament: s => s.k === 'red' ? '#d0736a' : '#ffd98a', xstar: '#ffd98a'
      }),
      after(svg) {
        el('rect', { x: -200, y: -100, width: 2000, height: 1200, fill: 'url(#water-warm)', style: 'mix-blend-mode:screen', 'pointer-events': 'none' }, svg);
        el('rect', { x: -200, y: -100, width: 2000, height: 1200, filter: 'url(#water-gran)', style: 'mix-blend-mode:multiply', opacity: .35, 'pointer-events': 'none' }, svg);
      }
    }
  };

  /* ---- the two paintings: Chicago printed in three inks, Easton in pen and wash ----
     The artwork is a picture; tap areas, lettering and the moving light are drawn over it. */
  const PAINTED = {
    'chicago-riso': {
      src: 'art/chicago-riso.webp?v=40e9e969', bg: '#2a3f63', jb: [1031, 800],
      label: 'Sunset on the Chicago River from a tour boat, printed in three inks: Marina City, the AMA slab, the glass tower and the floodlit Wrigley clock on the left, the St. Regis, Mather Tower and the domed Jewelers Building on the right, and two people on a bench under one blanket',
      hits: [['jukebox', 'M978 780H1092V915H978Z'], ['us', 'M640 560H970V900H640Z']],
      draw(g, x0, y0, x1) {
        if (x1 - x0 < 1280) return; // no room beside the menu
        const F = { 'font-family': "Caprasimo, 'IM Fell English', serif" }, y = Math.max(74, y0 + 66), x = x0 + 58;
        txt(g, x + 2.5, y + 2, 'Chicago', { ...F, 'font-size': 58, fill: '#ff5854' }); txt(g, x, y, 'Chicago', { ...F, 'font-size': 58, fill: '#f7f0e2' });
      }
    },
    'easton-sketch': {
      src: 'art/easton-sketchbook.webp?v=ed0487f0', bg: '#f6eede', jb: [1382, 668],
      label: 'A sketchbook page in pen and watercolour: Centre Square in Easton, Pennsylvania on a snowy night, the Peace Candle burning between two rows of lit brick shops, a tall tree, cider and cookie stalls, carolers, a snowman, two people looking up at the flame, a collie asleep and a grey cat in a Santa hat',
      hits: [['jukebox', 'M1345 655H1420V752H1345Z'], ['us', 'M795 670H1062V1000H795Z'], ['fluffy', 'M1258 866H1488V962H1258Z'], ['choir', 'M1160 706H1350V840H1160Z'], ['snowman', 'M566 742H664V894H566Z'], ['miaou', 'M1075 830H1200V975H1075Z'], ['pip', 'M248 390H298V452H248Z']],
      draw(g, x0, y0, x1, y1) {
        const F = { 'font-family': 'Caveat, cursive', fill: '#2b2421' }, x = Math.max(40, x0 + 30);
        txt(g, 228, 838, 'hot cider', { ...F, 'font-size': 31, 'font-weight': 700, 'text-anchor': 'middle', transform: 'rotate(-1.5 228 838)' });
        txt(g, 1530, 846, 'cookies', { ...F, 'font-size': 27, 'font-weight': 700, 'text-anchor': 'middle', transform: 'rotate(1.2 1530 846)' });
        if (y1 > 992) txt(g, x, 984, 'Centre Square, Easton. The candle is lit.', { ...F, 'font-size': 32, transform: `rotate(-.6 ${f(x)} 984)` });
      }
    }
  };
  function painted(host, key) {
    const o = PAINTED[key], svg = baseSvg(host, 'painted', o.label);
    el('rect', { x: -200, y: -100, width: 2000, height: 1200, fill: o.bg }, svg);
    const im = el('image', { x: -200, y: -100, width: 2000, height: 1200, preserveAspectRatio: 'none', class: 'art' }, svg);
    im.addEventListener('load', () => im.classList.add('in')); if (!window.FLAT) im.setAttribute('href', o.src);
    const df = el('defs', {}, svg);
    (o.glow || []).forEach(([cx, cy, r, c, a, t], i) => {
      const id = key + '-g' + i, rg = el('radialGradient', { id }, df); el('stop', { offset: 0, 'stop-color': c, 'stop-opacity': a }, rg); el('stop', { offset: 1, 'stop-color': c, 'stop-opacity': 0 }, rg);
      el('circle', { cx, cy, r, fill: `url(#${id})`, class: 'flick', style: `animation-duration:${t}s` }, svg);
    });
    (o.glints || []).forEach(([x, y, w], i) => el('ellipse', { cx: x, cy: y, rx: w, ry: 1.5, fill: '#fff0c0', class: 'glint', style: `animation-delay:${f(i * .55)}s` }, svg));
    chrome(svg, o.draw);
    o.hits.forEach(([k, d]) => el('path', { d, fill: '#fff', 'fill-opacity': 0 }, el('g', { 'data-cat': k, class: k === 'us' ? '' : 'cat' }, svg)));
    return { svg, jb: o.jb };
  }

  function render(place, style, host) {
    let out;
    if (PAINTED[place + '-' + style]) out = painted(host, place + '-' + style);
    else if (place === 'lisbon') out = { svg: style === 'azul' ? azul(host) : style === 'sketch' ? sketch(host) : wood(host), jb: [1163, 548] };
    else {
      const sc = place === 'chicago' ? chicago() : place === 'easton' ? easton() : home();
      out = { svg: flat(host, sc, THEMES[style]), jb: sc.jb };
    }
    // wide windows show more of the scene at the sides (where it is drawn) instead of cutting off the top and bottom
    out.svg._xpad = 200;
    return out;
  }
  function fit(svg) {
    const r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
    const A = r.width / r.height, W = Math.min(Math.max(1600, 1000 * A), 1600 + 2 * (svg._xpad || 0)), vx = (1600 - W) / 2;
    const vb = `${f(vx)} 0 ${f(W)} 1000`; if (svg.getAttribute('viewBox') !== vb) svg.setAttribute('viewBox', vb);
    const k = Math.max(r.width / W, r.height / 1000), w = r.width / k, h = r.height / k, x0 = vx + (W - w) / 2, y0 = (1000 - h) / 2;
    (svg._chrome || []).forEach(fn => fn(x0, y0, x0 + w, y0 + h));
  }

  // where the street of a row of houses runs, for the tram
  const street = (x, d) => { const r0 = ridge(x) + 40 + 48 * bump(x); return r0 + (800 - r0) * Math.pow(d, 1.25); };
  return { render, fit, street, coupleBack, walkItems, ART: Object.values(PAINTED).map(o => o.src).concat('art/easton-miaou.webp?v=b91548db', 'art/easton-pieces.webp?v=e388b032') };
})();
