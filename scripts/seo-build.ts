import fs from 'fs';
import path from 'path';
import { articles } from '../src/data/articles';

const ORIGIN = 'https://tryit.qzz.io';
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonAttr(str: string): string {
  return escapeHtml(str).replace(/\r?\n/g, ' ');
}

/** Lightweight Markdown -> semantic HTML converter for static SEO pre-rendering */
function markdownToHtml(md: string): string {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let inUl = false;
  let inOl = false;
  let inTable = false;
  let tableHeaderDone = false;

  const closeLists = () => {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  };
  const closeTable = () => {
    if (inTable) { out.push('</tbody></table>'); inTable = false; tableHeaderDone = false; }
  };

  const inline = (text: string) => {
    let s = escapeHtml(text);
    // images ![alt](url)
    s = s.replace(/!\[([^\]]*)\]\((https?:\/\/[^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy" style="max-width:100%;border-radius:8px;margin:12px 0;" />');
    // links [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#4f46e5;">$1</a>');
    // bold **text**
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // inline code `code`
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    return s;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      closeLists();
      closeTable();
      continue;
    }
    if (line === '---' || line === '***') {
      closeLists();
      closeTable();
      out.push('<hr />');
      continue;
    }
    // Table row
    if (line.startsWith('|') && line.endsWith('|')) {
      closeLists();
      const cells = line.slice(1, -1).split('|').map(c => c.trim());
      if (cells.every(c => /^:?-+:?$/.test(c))) {
        tableHeaderDone = true;
        continue;
      }
      if (!inTable) {
        inTable = true;
        tableHeaderDone = false;
        out.push('<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;"><thead><tr>');
        for (const c of cells) {
          out.push(`<th style="padding:8px;border:1px solid #cbd5e1;background:#f1f5f9;text-align:left;">${inline(c)}</th>`);
        }
        out.push('</tr></thead><tbody>');
      } else {
        out.push('<tr>');
        for (const c of cells) {
          out.push(`<td style="padding:8px;border:1px solid #cbd5e1;">${inline(c)}</td>`);
        }
        out.push('</tr>');
      }
      continue;
    }
    closeTable();

    if (line.startsWith('#### ')) {
      closeLists();
      out.push(`<h4>${inline(line.slice(5))}</h4>`);
    } else if (line.startsWith('### ')) {
      closeLists();
      out.push(`<h3>${inline(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      closeLists();
      out.push(`<h2>${inline(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      closeLists();
      out.push(`<h2>${inline(line.slice(2))}</h2>`);
    } else if (line.startsWith('> ')) {
      closeLists();
      out.push(`<blockquote style="border-left:4px solid #4f46e5;padding-left:12px;color:#334155;">${inline(line.slice(2))}</blockquote>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (inOl) { out.push('</ol>'); inOl = false; }
      if (!inUl) { out.push('<ul>'); inUl = true; }
      out.push(`<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (/^\d+\.\s+/.test(line)) {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (!inOl) { out.push('<ol>'); inOl = true; }
      out.push(`<li>${inline(line.replace(/^\d+\.\s+/, ''))}</li>`);
    } else {
      closeLists();
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  closeLists();
  closeTable();
  return out.join('\n');
}

interface PageSpec {
  routePath: string;
  title: string;
  description: string;
  ogType: 'website' | 'article';
  jsonLd: object[];
  bodyHtml: string;
  lastmod: string;
  priority: string;
  changefreq: string;
}

const navHtml = `
<nav style="margin-top: 12px; display: flex; flex-wrap: wrap; gap: 14px; font-size: 14px; font-weight: bold;">
  <a href="/" style="color: #4f46e5; text-decoration: none;">首頁房貸試算</a>
  <a href="/affordability" style="color: #4f46e5; text-decoration: none;">購屋能力評估</a>
  <a href="/closing-costs" style="color: #4f46e5; text-decoration: none;">買房規費精算</a>
  <a href="/early-repay-vs-invest" style="color: #4f46e5; text-decoration: none;">房貸vs存股0050</a>
  <a href="/refinance-calc" style="color: #4f46e5; text-decoration: none;">轉貸省息精算</a>
  <a href="/new-youth-compare" style="color: #4f46e5; text-decoration: none;">新青安40年推演</a>
  <a href="/bank-quota" style="color: #4f46e5; text-decoration: none;">72-2銀行排隊看板</a>
  <a href="/blog" style="color: #4f46e5; text-decoration: none;">房貸知識專題庫</a>
  <a href="/about" style="color: #4f46e5; text-decoration: none;">關於智庫與編審團</a>
</nav>`;

function wrapShell(h1: string, subtitle: string, mainContent: string): string {
  return `
    <div id="root">
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; color: #1e293b; line-height: 1.7;">
        <header style="border-bottom: 2px solid #4f46e5; padding-bottom: 16px; margin-bottom: 24px;">
          <h1 style="color: #1e1b4b; font-size: 28px; margin: 0 0 8px 0;">${escapeHtml(h1)}</h1>
          <p style="color: #64748b; font-size: 14px; margin: 0;">${escapeHtml(subtitle)}</p>
          ${navHtml}
        </header>
        <main>${mainContent}</main>
        <footer style="border-top: 1px solid #e2e8f0; padding-top: 16px; margin-top: 32px; font-size: 12px; color: #94a3b8; text-align: center;">
          <p>© 2026 台灣房貸指南與試算智庫 (Taiwan Mortgage Intelligence Hub). All rights reserved.</p>
        </footer>
      </div>
    </div>`;
}

function injectPageHtml(template: string, spec: PageSpec): string {
  const canonicalUrl = `${ORIGIN}${spec.routePath === '/' ? '/' : spec.routePath}`;
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(spec.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeJsonAttr(spec.description)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );

  // Open Graph & Twitter tags
  html = html.replace(/<meta property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${spec.ogType}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${canonicalUrl}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escapeJsonAttr(spec.title)}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${escapeJsonAttr(spec.description)}" />`);

  html = html.replace(/<meta property="twitter:url" content="[^"]*"\s*\/?>/, `<meta property="twitter:url" content="${canonicalUrl}" />`);
  html = html.replace(/<meta property="twitter:title" content="[^"]*"\s*\/?>/, `<meta property="twitter:title" content="${escapeJsonAttr(spec.title)}" />`);
  html = html.replace(/<meta property="twitter:description" content="[^"]*"\s*\/?>/, `<meta property="twitter:description" content="${escapeJsonAttr(spec.description)}" />`);

  // Replace default JSON-LD block for non-home pages so each route has accurate structured data
  if (spec.routePath !== '/') {
    const ldScript = `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': spec.jsonLd }, null, 2)}\n    </script>`;
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ldScript);
  }

  // Replace <div id="root">...</div> before Converly / </body>
  if (spec.routePath !== '/') {
    html = html.replace(
      /<div id="root">[\s\S]*?(?=<!-- Converly|<script>var Converly|<\/body>)/,
      `${spec.bodyHtml}\n    `
    );
  }

  return html;
}

const today = '2027-01-01';

const corePages: PageSpec[] = [
  {
    routePath: '/',
    title: '台灣房貸指南與試算智庫｜2026新青安、購屋能力與本息攤還分析',
    description: '台灣最專業權威的房貸試算與購屋智庫，支援2026新青安40年推演、購屋能力逆推、轉貸省息回本精算、銀行法72-2排隊水位實況與本息攤還圖表。由合格地政士與理財顧問團隊嚴謹編審。',
    ogType: 'website',
    jsonLd: [],
    bodyHtml: '',
    lastmod: today,
    priority: '1.0',
    changefreq: 'daily',
  },
  {
    routePath: '/affordability',
    title: '購屋能力評估與自備款逆推計算機｜買多少房才不吃緊？房貸負擔能力試算',
    description: '依據家庭月收入、現有自備款與 333 購屋法則，精算您能負擔的合理房屋總價與安全月付金，避開房貸成數不足與現金流斷水危機。',
    ogType: 'website',
    lastmod: today,
    priority: '0.9',
    changefreq: 'weekly',
    jsonLd: [{
      '@type': 'WebApplication',
      name: '購屋負擔能力與自備款逆推計算機',
      url: `${ORIGIN}/affordability`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' },
    }],
    bodyHtml: wrapShell(
      '購屋負擔能力與自備款逆推評估器',
      '依據家庭月收入、負債比 DTI 60% 上限與 333 法則，精算合理購屋總價',
      `<section><h2>如何用薪資與自備款逆推合理買房總價？</h2>
       <p>輸入您的家庭月收入、現有自備款與預期貸款利率（如新青安 1.775% 或一般首購 2.185%），系統將同時計算「收入端可承受總價」與「自備款端可購買總價」，取較低者作為安全購屋上限。</p>
       <ul>
         <li><strong>333 購屋法則：</strong>每月房貸支出不超過家庭月收入的 1/3，維持生活品質與緊急預備金。</li>
         <li><strong>銀行 DTI 負債比上限：</strong>多數銀行要求月負債總額（含房貸與信貸）不超過月收入 60%。</li>
       </ul>
       <p><a href="/">回到首頁房貸試算機</a> ｜ <a href="/closing-costs">試算買房交屋隱藏規費</a></p></section>`
    ),
  },
  {
    routePath: '/closing-costs',
    title: '買房交屋總成本與隱形規費精算機｜契稅、代書費、仲介費與裝潢預算一次算',
    description: '買房只準備 2 成頭期款絕對不夠！精確試算契稅（房屋現值 6%）、地政規費、印花稅、代書過戶簽約費、履約保證手續費與裝潢家電預備金。',
    ogType: 'website',
    lastmod: today,
    priority: '0.9',
    changefreq: 'weekly',
    jsonLd: [{
      '@type': 'WebApplication',
      name: '買房交屋總成本與隱形規費精算機',
      url: `${ORIGIN}/closing-costs`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
    }],
    bodyHtml: wrapShell(
      '買房交屋總成本與隱形規費精算機',
      '一次算出契稅、印花稅、地政設定規費、代書費、仲介費與履約保證費',
      `<section><h2>買房頭期款以外的 6 大交屋隱形成本</h2>
       <ul>
         <li><strong>契稅：</strong>房屋評定現值 × 6%（買賣移轉）。</li>
         <li><strong>地政登記規費與書狀費：</strong>買賣移轉為申報地價 + 房屋現值的千分之一，抵押權設定為設定金額（貸款 × 1.2）的千分之一。</li>
         <li><strong>代書費（地政士）：</strong>簽約、過戶、抵押權設定與實價登錄代辦，通常約 1.5 萬 ~ 2.5 萬元。</li>
         <li><strong>履約保證費：</strong>買賣總價萬分之六（買賣雙方各半，約萬分之三）。</li>
       </ul></section>`
    ),
  },
  {
    routePath: '/early-repay-vs-invest',
    title: '房貸提早還清 vs 存股 0050 投資決策模型｜多餘資金該還房貸還是買 ETF？',
    description: '手上多出一筆年終獎金或閒置資金，該拿去提前還房貸（省下 2.185% 利息）還是定期定額存股 0050 / 美股大盤？30 年複利與淨資產精算比較。',
    ogType: 'website',
    lastmod: today,
    priority: '0.9',
    changefreq: 'weekly',
    jsonLd: [{
      '@type': 'WebApplication',
      name: '房貸提早還清 vs 存股 0050 投資決策模型',
      url: `${ORIGIN}/early-repay-vs-invest`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
    }],
    bodyHtml: wrapShell(
      '房貸提早還清 vs 存股 0050 投資決策模型',
      '量化比較「提前清償房貸省利息」與「長期投入市值型 ETF 複利」之 30 年終端淨資產差異',
      `<section><h2>核心決策邏輯：資金機會成本比較</h2>
       <p>台灣優質首購房貸利率約 1.775% ~ 2.25%，若長期投資市值型 ETF（如 0050 或 S&P 500）年化報酬率高於房貸利率，長期複利效應通常優於提前還本；但仍須評估個人風險承受度與現金流安全。</p></section>`
    ),
  },
  {
    routePath: '/refinance-calc',
    title: '房貸轉貸損益與回本期精算器｜轉貸降息划算嗎？違約金與代書規費試算',
    description: '輸入現行房貸餘額、新轉貸利率與違約金、塗銷設定代書規費，精算轉貸省下的利息能否覆蓋成本，以及精確損益平衡回本月數。',
    ogType: 'website',
    lastmod: today,
    priority: '0.9',
    changefreq: 'weekly',
    jsonLd: [{
      '@type': 'WebApplication',
      name: '房貸轉貸損益與回本期精算器',
      url: `${ORIGIN}/refinance-calc`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
    }],
    bodyHtml: wrapShell(
      '房貸轉貸損益與回本期精算器',
      '精算轉貸降息每月省下的利息、扣掉違約金與地政設定費後，幾個月能回本',
      `<section><h2>轉貸前必算的 4 項隱藏費用</h2>
       <p>轉貸不是只看利率差！必須將原銀行綁約違約金、新銀行開辦費（約 3,000~8,000 元）、地政抵押權設定規費（貸款金額 × 1.2 × 0.1%）及代書費一併計入，算出真實回本月數。</p></section>`
    ),
  },
  {
    routePath: '/new-youth-compare',
    title: '新青安 40 年 vs 30 年沙盤推演｜寬限期 5 年後月付金暴增試算比較',
    description: '深度比較新青安貸款 40 年期與 30 年期在 5 年寬限期內外的月還款差距、總利息差異，避開寬限期結束後月付金暴增 2.7 倍的斷頭風險。',
    ogType: 'website',
    lastmod: today,
    priority: '0.9',
    changefreq: 'weekly',
    jsonLd: [{
      '@type': 'WebApplication',
      name: '新青安 40 年 vs 30 年 沙盤推演',
      url: `${ORIGIN}/new-youth-compare`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
    }],
    bodyHtml: wrapShell(
      '新青安 40 年 vs 30 年 沙盤推演',
      '比較新青安 1,000 萬額度、1.775% 利率在不同年限與 5 年寬限期前後的真實月付金壓力',
      `<section><h2>1,000 萬新青安：30 年 vs 40 年期月付金比較</h2>
       <p>以補貼後利率 1.775%、寬限期 5 年計算：寬限期內每月僅繳息約 14,792 元；寬限期結束後，30 年期每月本息約 41,200 元，40 年期則約 32,600 元，但總利息支出會明顯增加。</p></section>`
    ),
  },
  {
    routePath: '/bank-quota',
    title: '全台銀行法 72-2 滿水位即時排隊看板｜2026 各大行庫房貸撥款天數與利率',
    description: '即時追蹤台灣銀行、土地銀行、合庫、中信、富邦、國泰世華等公私立銀行《銀行法》第72條之2放款水位、排隊撥款天數與首購地板利率。',
    ogType: 'website',
    lastmod: today,
    priority: '0.9',
    changefreq: 'daily',
    jsonLd: [{
      '@type': 'WebPage',
      name: '全台銀行 72-2 滿水位即時排隊看板',
      url: `${ORIGIN}/bank-quota`,
    }],
    bodyHtml: wrapShell(
      '全台銀行法 72-2 滿水位即時排隊看板',
      '追蹤 2026 各大公股與民營銀行住宅放款 30% 上限水位、收件門檻與撥款排隊天數',
      `<section><h2>什麼是銀行法第 72 條之 2 限貸警戒？</h2>
       <p>商業銀行住宅建築及企業建築放款總額不得超過存款總餘額與金融債券發售額之和的 30%。當個別銀行接近 28% ~ 28.5% 警戒線時，會啟動排隊撥款（30~60 天）、提高利率或優先承作自住首購。</p></section>`
    ),
  },
  {
    routePath: '/800w',
    title: '800萬房貸一個月要還多少錢？｜2026 新青安 1.775% 與 30/40 年期試算',
    description: '貸款 800 萬買房每月要繳多少？完整試算新青安 1.775%（30年約28,678元、40年約23,289元）與一般首購 2.185% 月付金、5年寬限期前後差異與薪資門檻。',
    ogType: 'website',
    lastmod: today,
    priority: '0.8',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'WebPage', name: '800萬房貸專題精算', url: `${ORIGIN}/800w` }],
    bodyHtml: wrapShell(
      '800 萬房貸一個月還多少？2026 新青安與一般首購試算',
      '精算 800 萬房貸在 30 年與 40 年期、5 年寬限期前後的真實月付金與建議月薪',
      `<section><h2>800 萬房貸月付金速查</h2>
       <p>全額適用新青安 1.775%：30 年期無寬限期月付約 28,678 元、40 年期約 23,289 元；5 年寬限期內僅繳息約 11,833 元。一般首購 2.185% 30 年期約 30,315 元。</p></section>`
    ),
  },
  {
    routePath: '/1000w',
    title: '1000萬房貸一個月要還多少錢？｜2026 新青安 1.775% 30年 vs 40年試算',
    description: '貸款 1000 萬買房每月要繳多少？完整試算新青安 1.775%（30年約35,847元、40年約29,112元）與一般首購 2.185%（約37,894元）及 5 年寬限期月付金。',
    ogType: 'website',
    lastmod: today,
    priority: '0.8',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'WebPage', name: '1000萬房貸專題精算', url: `${ORIGIN}/1000w` }],
    bodyHtml: wrapShell(
      '1000 萬房貸一個月還多少？2026 新青安與一般首購試算',
      '精算 1000 萬房貸在 30 年與 40 年期、5 年寬限期前後的真實月付金與建議月薪',
      `<section><h2>1,000 萬房貸月付金速查</h2>
       <p>全額適用新青安 1.775%：30 年期無寬限期月付約 35,847 元、40 年期約 29,112 元；5 年寬限期內僅繳息約 14,792 元。一般首購 2.185% 30 年期約 37,894 元。</p></section>`
    ),
  },
  {
    routePath: '/1200w',
    title: '1200萬房貸一個月要還多少錢？｜2026 新青安 1000萬 + 一般房貸 200萬混合試算',
    description: '貸款 1200 萬買房每月要繳多少？完整拆解「1000萬新青安（1.775%）+ 200萬商業房貸（2.185%）」的 30 年與 40 年混合月付金與寬限期前後變化。',
    ogType: 'website',
    lastmod: today,
    priority: '0.8',
    changefreq: 'monthly',
    jsonLd: [{
      '@type': 'WebPage',
      name: '1200萬房貸專題精算',
      url: `${ORIGIN}/1200w`,
    }],
    bodyHtml: wrapShell(
      '1200 萬房貸專題精算（新青安 1000 萬 + 一般房貸 200 萬）',
      '精算超過新青安 1,000 萬上限後，混合兩種利率的真實月付金與家庭所得門檻',
      `<section><h2>1,200 萬房貸如何搭配最省息？</h2>
       <p>新青安上限為 1,000 萬元，超出部分（200 萬元）將依一般首購地板利率（約 2.185% 起）計息，兩筆貸款採分段合併計算月付金。</p></section>`
    ),
  },
  {
    routePath: '/1500w',
    title: '1500萬房貸一個月要還多少錢？｜2026 新青安 1000萬 + 一般房貸 500萬試算',
    description: '貸款 1500 萬買房每月要繳多少？精算「1000萬新青安（1.775%）+ 500萬一般房貸（2.185%）」30年約54,794元、40年約44,744元及雙薪家庭月薪門檻。',
    ogType: 'website',
    lastmod: today,
    priority: '0.8',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'WebPage', name: '1500萬房貸專題精算', url: `${ORIGIN}/1500w` }],
    bodyHtml: wrapShell(
      '1500 萬房貸一個月還多少？2026 新青安混合試算',
      '精算 1500 萬房貸（1000 萬新青安 + 500 萬一般房貸）30 年與 40 年月付金',
      `<section><h2>1,500 萬房貸月付金速查</h2>
       <p>新青安 1,000 萬（1.775%）搭配一般首購 500 萬（2.185%）：30 年期無寬限期月付約 54,794 元、40 年期約 44,744 元；建議家庭月收入 16～18 萬元以上。</p></section>`
    ),
  },
  {
    routePath: '/2000w',
    title: '2000萬房貸一個月要還多少錢？｜2026 新青安混合 30年 vs 40年與薪資門檻試算',
    description: '貸款 2000 萬買房每月要繳多少？精算「1000萬新青安 + 1000萬一般房貸」30年約73,741元、40年約60,377元，與一般首購 2.185%（約75,788元）對照。',
    ogType: 'website',
    lastmod: today,
    priority: '0.8',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'WebPage', name: '2000萬房貸專題精算', url: `${ORIGIN}/2000w` }],
    bodyHtml: wrapShell(
      '2000 萬房貸一個月還多少？2026 新青安混合試算',
      '精算 2000 萬房貸在 30 年與 40 年期、5 年寬限期前後的真實月付金與建議月薪',
      `<section><h2>2,000 萬房貸月付金速查</h2>
       <p>新青安 1,000 萬（1.775%）搭配一般首購 1,000 萬（2.185%）：30 年期無寬限期月付約 73,741 元、40 年期約 60,377 元；一般首購全額 2.185% 30 年約 75,788 元。</p></section>`
    ),
  },
  {
    routePath: '/blog',
    title: `房貸知識庫與買房政策專題庫｜${articles.length}篇地政士與估價師專業審定文章`,
    description: '深入淺出的房貸知識、央行選擇性信用管制、新青安一生一次防坑指南、聯徵分數提升法與重購退稅全攻略。',
    ogType: 'website',
    lastmod: today,
    priority: '0.9',
    changefreq: 'daily',
    jsonLd: [{
      '@type': 'Blog',
      name: '台灣房貸指南與試算智庫專題知識庫',
      url: `${ORIGIN}/blog`,
    }],
    bodyHtml: wrapShell(
      `房貸知識庫與買房政策專題庫（共 ${articles.length} 篇）`,
      '國家特考合格地政士、不動產估價師與 CFP® 理財顧問審定之實務指南',
      `<section><h2>全部 ${articles.length} 篇房貸與購屋實戰專文</h2><ul>
       ${articles.map(a => `<li style="margin-bottom:10px;"><a href="/blog/${a.id}" style="color:#4f46e5;font-weight:bold;">${escapeHtml(a.title)}</a> <span style="color:#64748b;font-size:13px;">(${a.date})</span><br/><span style="font-size:13px;color:#475569;">${escapeHtml(a.excerpt)}</span></li>`).join('\n')}
       </ul></section>`
    ),
  },
  {
    routePath: '/about',
    title: '關於智庫與專業編審團隊資歷｜台灣房貸指南與試算智庫',
    description: '認識台灣房貸指南與試算智庫的國家特考合格地政士、估價師與 CFP® 理財規劃顧問團隊，秉持客觀透明與專業查核。',
    ogType: 'website',
    lastmod: today,
    priority: '0.7',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'AboutPage', name: '關於台灣房貸指南與試算智庫編審團隊', url: `${ORIGIN}/about` }],
    bodyHtml: wrapShell(
      '關於智庫與專業編審團隊資歷',
      '國家特考合格地政士、不動產估價師與 CFP® 理財顧問共同把關 YMYL 財務內容',
      `<section><p>本智庫由陳冠宇地政士、張家豪不動產估價師與林志豪 CFP® 國際認證理財規劃顧問共同編審，致力於提供台灣購屋族透明、精準且免費的房貸試算與法規解析工具。</p></section>`
    ),
  },
  {
    routePath: '/editorial-policy',
    title: '編審方針、事實查核與廣告政策｜台灣房貸指南與試算智庫',
    description: '說明本智庫 YMYL 財務法規審核標準、國家證照專家事實查核流程與 Google 網站發布商廣告品質自律政策。',
    ogType: 'website',
    lastmod: today,
    priority: '0.7',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'WebPage', name: '編審方針與廣告政策', url: `${ORIGIN}/editorial-policy` }],
    bodyHtml: wrapShell(
      '編審方針、事實查核與廣告政策',
      '遵循 Google YMYL 財務專業規範與中央銀行、財政部最新公告查核標準',
      `<section><p>所有利率、成數與稅費文章均比對中央銀行業務局、財政部及地政法規原文，並由專業團隊定期覆核更新。</p></section>`
    ),
  },
  {
    routePath: '/contact',
    title: '讀者反饋與政策勘誤聯絡處｜台灣房貸指南與試算智庫',
    description: '如果您發現任何法規異動、銀行授信政策更動或有功能建議，歡迎隨時向智庫編審團提出。',
    ogType: 'website',
    lastmod: today,
    priority: '0.6',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'ContactPage', name: '聯絡台灣房貸指南與試算智庫', url: `${ORIGIN}/contact` }],
    bodyHtml: wrapShell(
      '讀者反饋與政策勘誤聯絡處',
      '聯絡信箱：111@tryit.qzz.io',
      `<section><p>若有任何房貸試算建議、銀行利率勘誤或合作洽詢，歡迎來信至 111@tryit.qzz.io。</p></section>`
    ),
  },
  {
    routePath: '/privacy',
    title: '隱私權政策 (Privacy Policy)｜台灣房貸指南與試算智庫',
    description: '台灣房貸指南與試算智庫隱私權政策與 Cookie 使用說明，堅持零個資收集、所有試算皆於瀏覽器本地運算。',
    ogType: 'website',
    lastmod: today,
    priority: '0.5',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'WebPage', name: '隱私權政策', url: `${ORIGIN}/privacy` }],
    bodyHtml: wrapShell(
      '隱私權政策 (Privacy Policy)',
      '所有房貸試算均於用戶瀏覽器端本地執行，不上傳個人財務數據',
      `<section><p>本網站不要求註冊登入，亦不收集或儲存您輸入的薪資、貸款金額等個人財務資料。</p></section>`
    ),
  },
  {
    routePath: '/terms',
    title: '服務條款與免責聲明 (Terms of Service)｜台灣房貸指南與試算智庫',
    description: '台灣房貸指南與試算智庫服務條款與試算免責聲明，試算結果僅供財務規劃參考。',
    ogType: 'website',
    lastmod: today,
    priority: '0.5',
    changefreq: 'monthly',
    jsonLd: [{ '@type': 'WebPage', name: '服務條款與免責聲明', url: `${ORIGIN}/terms` }],
    bodyHtml: wrapShell(
      '服務條款與免責聲明',
      '試算數據與政策解析僅供參考，實際核貸條件以承貸金融機構正式合約為準',
      `<section><p>本智庫提供之房貸計算公式與文章資訊僅供一般財務規劃參考，不構成任何金融機構之核貸承諾。</p></section>`
    ),
  },
];

function buildAllPages() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing ${templatePath}. Run vite build first.`);
  }
  const template = fs.readFileSync(templatePath, 'utf-8');

  const allSpecs: PageSpec[] = [...corePages];

  for (let idx = 0; idx < articles.length; idx++) {
    const a = articles[idx];
    const routePath = `/blog/${a.id}`;
    const articleHtml = markdownToHtml(a.content);
    const related = [
      articles[(idx + 1) % articles.length],
      articles[(idx + 2) % articles.length],
      articles[(idx + 3) % articles.length],
    ];
    allSpecs.push({
      routePath,
      title: `${a.title}｜台灣房貸指南與試算智庫`,
      description: a.excerpt,
      ogType: 'article',
      lastmod: a.date || today,
      priority: '0.8',
      changefreq: 'monthly',
      jsonLd: [
        {
          '@type': 'Article',
          headline: a.title,
          description: a.excerpt,
          datePublished: a.date,
          dateModified: a.date,
          mainEntityOfPage: `${ORIGIN}${routePath}`,
          author: { '@type': 'Organization', name: '台灣房貸指南與試算智庫編輯部' },
          publisher: { '@type': 'Organization', name: '台灣房貸指南與試算智庫編輯部', url: `${ORIGIN}/` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '首頁', item: `${ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: '房貸知識庫', item: `${ORIGIN}/blog` },
            { '@type': 'ListItem', position: 3, name: a.title, item: `${ORIGIN}${routePath}` },
          ],
        },
      ],
      bodyHtml: wrapShell(
        a.title,
        `發布日期：${a.date} · 台灣房貸指南與試算智庫編審團`,
        `<article>
          <p style="background:#f8fafc;padding:14px;border-left:4px solid #4f46e5;font-weight:500;">${escapeHtml(a.excerpt)}</p>
          ${articleHtml}
          <section style="margin-top:24px;padding:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
            <h2 style="font-size:18px;margin-top:0;">相關延伸閱讀</h2>
            <ul>
              ${related.map(r => `<li><a href="/blog/${r.id}" style="color:#4f46e5;">${escapeHtml(r.title)}</a></li>`).join('\n              ')}
            </ul>
          </section>
          <hr />
          <p><a href="/blog">← 瀏覽全部 ${articles.length} 篇房貸知識專文</a> ｜ <a href="/">使用房貸試算機</a></p>
        </article>`
      ),
    });
  }

  let written = 0;
  for (const spec of allSpecs) {
    if (spec.routePath === '/') continue;
    const relPath = spec.routePath.replace(/^\//, '');
    const outFile = path.join(DIST_DIR, `${relPath}.html`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, injectPageHtml(template, spec), 'utf-8');
    written++;
  }

  // Generate fresh sitemap.xml with all 126 URLs
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allSpecs
  .map(
    s => `  <url>
    <loc>${ORIGIN}${s.routePath}</loc>
    <lastmod>${s.lastmod}</lastmod>
    <changefreq>${s.changefreq}</changefreq>
    <priority>${s.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

  console.log(`SEO Pre-render complete: generated ${written} static route HTML files and ${allSpecs.length} sitemap URLs.`);
}

buildAllPages();
