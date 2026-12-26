import { useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { articles } from '../data/articles';

export function GeoMetadataInjector() {
  const location = useLocation();
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    // 1. Remove previous dynamic schema scripts
    const removeExistingSchemas = () => {
      const existingScripts = document.querySelectorAll('script[data-geo-schema="true"]');
      existingScripts.forEach(script => script.remove());
    };
    removeExistingSchemas();

    const path = location.pathname;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://tryit.qzz.io';
    const canonicalUrl = `${origin}${path === '/' ? '' : path}`;

    // Base Organization Schema (E-E-A-T credentials)
    const organizationSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${origin}/#organization`,
      'name': '台灣房貸指南與試算智庫編輯部',
      'url': `${origin}/`,
      'logo': `${origin}/favicon.svg`,
      'email': '111@tryit.qzz.io',
      'description': '台灣最專業權威的房屋貸款試算、首購新青安政策與不動產置產決策智庫。由國家特考合格地政士、估價師與理財顧問團隊共同編審。',
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': '敦化南路二段',
        'addressLocality': '台北市大安區',
        'addressCountry': 'TW'
      },
      'knowsAbout': [
        '房屋貸款利率與本息本金攤還',
        '青年安心成家購屋優惠貸款精進方案 (新青安)',
        '銀行法第72條之2住宅建築放款30%限額',
        '中央銀行選擇性信用管制第7波措施',
        '房屋買賣過戶規費、契稅與地政登記規費',
        '不動產估價與銀行擔保品鑑價折算率',
        '房貸轉貸省息與違約金損益平衡分析'
      ]
    };

    let title = '台灣房貸指南與試算智庫｜2026新青安、購屋能力與本息攤還分析';
    let description = '台灣最專業權威的房貸試算與購屋智庫，支援2026新青安40年推演、購屋能力逆推、轉貸省息回本精算、銀行法72-2排隊水位實況與本息攤還圖表。由合格地政士與理財顧問團隊嚴謹編審。';
    let pageSchemas: any[] = [organizationSchema];

    // Breadcrumb Helper
    const createBreadcrumbs = (items: { name: string; url: string }[]) => ({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': items.map((item, index) => ({
        '@type': 'ListItem',
        'position': index + 1,
        'name': item.name,
        'item': item.url
      }))
    });

    if (path === '/') {
      title = '台灣房貸指南與試算智庫｜2026新青安、購屋能力與本息攤還分析';
      description = '台灣最專業權威的房貸試算與購屋智庫，支援2026新青安40年推演、購屋能力逆推、轉貸省息回本精算、銀行法72-2排隊水位實況與本息攤還圖表。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          'name': '台灣房屋貸款與新青安線上精準計算機',
          'url': `${origin}/`,
          'applicationCategory': 'FinanceApplication',
          'operatingSystem': 'All',
          'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'TWD' },
          'description': '免費線上房貸計算機，秒算本息攤還、本金攤還、最長5年寬限期、40年貸款年限，完全符合台灣各行庫最新核貸利率公式。'
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          'mainEntity': [
            {
              '@type': 'Question',
              'name': '1000萬房貸一個月要還多少錢？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '以新青安貸款優惠利率 1.775%、30年期、無寬限期試算，本息平均攤還每月約需繳款 35,847 元；若採一般商業銀行房貸利率約 2.185%，每月繳款約 37,890 元。若享有 5 年寬限期，新青安寬限期內每月僅需繳息約 14,792 元，第 6 年起開始還本息，月付金增至約 41,200 元。'
              }
            },
            {
              '@type': 'Question',
              'name': '本息平均攤還跟本金平均攤還哪個比較划算？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '「本息平均攤還」每個月繳的總金額完全相同，好處是財務現金流穩定預測，適合薪水固定的上班族；「本金平均攤還」每個月償還固定金額的本金，利息則隨本金減少而逐期降低，初期繳款負擔最重，但整個貸款期間繳出的「總利息」最少，適合手頭自備資金較充足的買方。'
              }
            },
            {
              '@type': 'Question',
              'name': '什麼是銀行法第 72 條之 2 滿水位？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '中華民國《銀行法》第72條之2規定，商業銀行辦理住宅建築及企業建築放款總額，不得超過放款時所收存款總餘額及金融債券發售額之和的30%。當各銀行房貸接近警戒水位（通常為28%~28.5%）時，便會啟動限貸管制、拉高利率或排隊審查撥款，造成撥款週期延長至 45~60 天。'
              }
            }
          ]
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` }
        ])
      );
    } else if (path === '/affordability') {
      title = '購屋能力評估與自備款逆推計算機｜買多少房才不吃緊？房貸負擔能力試算';
      description = '依據家庭月收入、現有自備款與 333 購屋法則，精算您能負擔的合理房屋總價與安全月付金，避開房貸成數不足與現金流斷水危機。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          'name': '購屋負擔能力與自備款逆推計算機',
          'url': `${origin}/affordability`,
          'applicationCategory': 'FinanceApplication',
          'operatingSystem': 'All',
          'description': '依據月薪所得、每月可支配支出及現有頭期款，精算購屋最高預算、首購成數及每月安全房貸償還金額。'
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          'mainEntity': [
            {
              '@type': 'Question',
              'name': '買房自備款到底要準備幾成？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '一般住宅建議自備款至少準備總價的 2 成至 2.5 成。除了房屋頭期款之外，還需預留約總價 3%~5% 作為交屋代書規費、契稅、印花稅、履約保證手續費及初期基本家電裝潢準備金。'
              }
            },
            {
              '@type': 'Question',
              'name': '什麼是 333 購屋黃金法則？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '「333 法則」是指：自備款準備房屋總價的 1/3；每月房貸支出不超過家庭每月總淨收入的 1/3；剩餘的 1/3 作為日常生活開銷、家庭育兒與緊急預備金，以確保家庭財務穩健不受升息衝擊。'
              }
            }
          ]
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '購屋能力評估', url: `${origin}/affordability` }
        ])
      );
    } else if (path === '/closing-costs') {
      title = '買房交屋總成本與隱形規費精算機｜契稅、代書費、登記規費與裝潢準備金';
      description = '首購族必看！全台最詳細的交屋隱形支出計算器：房屋契稅(6%)、地政規費(0.1%)、印花稅、代書費、履約保證金及管委會預繳款完整明細一鍵試算。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          'name': '買房交屋總成本與隱形規費精算機',
          'url': `${origin}/closing-costs`,
          'applicationCategory': 'FinanceApplication',
          'operatingSystem': 'All',
          'description': '全台首創包含契稅、地政登記規費、代書簽約過戶費、履保金與社區管理費預繳之買房交屋全費用計算機。'
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          'mainEntity': [
            {
              '@type': 'Question',
              'name': '買房交屋時，契稅是怎麼計算的？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '買方需繳納的契稅計算公式為：房屋移轉現值（非實價登錄市價，而是地方稅捐稽徵處評定的房屋課稅現值）× 契稅稅率 6%。契稅通常在過戶前由承辦代書開立稅單通知買方繳納。'
              }
            },
            {
              '@type': 'Question',
              'name': '買賣不動產代書費通常是多少？買賣雙方如何分攤？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '代書簽約費約 2,000~3,000 元（雙方均分）；所有權買賣移轉登記代書費約 15,000~20,000 元（買方負擔）；若有辦理銀行房貸，抵押權設定代書費約 5,000~8,000 元（買方負擔）；實價登錄代辦費約 2,000~3,000 元（買方負擔）。'
              }
            }
          ]
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '買房總規費精算', url: `${origin}/closing-costs` }
        ])
      );
    } else if (path === '/early-repay-vs-invest') {
      title = '房貸提早還清 vs 存股 0050 投資決策模型｜提早還本金還是定期定額ETF？';
      description = '有額外資金或年終該先還房貸還是買ETF？精算 30 年終端資產差距、房貸省息與存股 0050/高股息的機會成本、升息風險與年齡適配指南。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          'name': '房貸提早還清 vs 存股 0050 決策模型',
          'url': `${origin}/early-repay-vs-invest`,
          'applicationCategory': 'FinanceApplication',
          'operatingSystem': 'All',
          'description': '比較加速償還房貸所節省的房貸利息支出 vs 將資金長期定期定額投入台灣50 (0050) 或全球股票市場之資產終端價值對比。'
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '房貸vs存股0050', url: `${origin}/early-repay-vs-invest` }
        ])
      );
    } else if (path === '/refinance-calc') {
      title = '房貸轉貸損益與回本期精算器｜降息幅度能打平違約金與代書規費嗎？';
      description = '輸入現有房貸餘額、各行庫新轉貸利率與違約金，精算每月省息金額、轉貸總規費成本，並得出精確損益平衡回本月數。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          'name': '房貸轉貸損益與回本期精算器',
          'url': `${origin}/refinance-calc`,
          'applicationCategory': 'FinanceApplication',
          'operatingSystem': 'All',
          'description': '提供轉貸新舊利率對比、違約金評估、塗銷抵押權設定規費、精算轉貸省息回本所需月數。'
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '轉貸省息試算', url: `${origin}/refinance-calc` }
        ])
      );
    } else if (path === '/new-youth-compare') {
      title = '2026新青安40年 vs 30年房貸利息與月繳沙盤推演｜寬限期月付金大剖析';
      description = '全面剖析新青安 40 年與 30 年月付金差距、寬限期 5 年後月繳暴增幅度、一生一次自住切結書與大數據稽查違規轉租風險。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          'name': '新青安 40年 vs 30年 試算比較器',
          'url': `${origin}/new-youth-compare`,
          'applicationCategory': 'FinanceApplication',
          'operatingSystem': 'All'
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '新青安推演', url: `${origin}/new-youth-compare` }
        ])
      );
    } else if (path === '/bank-quota') {
      title = '銀行法 72-2 滿水位即時排隊看板｜全台銀行房貸額度與撥款天數實況';
      description = '即時追蹤臺灣銀行、土地銀行、富邦、國泰等全台公私立行庫最新房貸額度狀態、排隊撥款天數 (30~60天)、收件限制與地板利率。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'Dataset',
          'name': '台灣各大金融機構房貸授信與銀行法72-2放款額度水位表',
          'description': '收錄台灣主要公股與民營商業銀行房屋貸款最新地板利率、銀行法72-2水位狀態及審核撥款預估工作天數。',
          'url': `${origin}/bank-quota`
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '72-2 銀行看板', url: `${origin}/bank-quota` }
        ])
      );
    } else if (path.startsWith('/blog/')) {
      const article = articles.find(a => a.id === id);
      if (article) {
        title = `${article.title}｜台灣房貸指南與試算智庫`;
        description = article.excerpt;

        const isStockPledge = article.id === 'stock-pledge-loan-for-down-payment-risks-and-central-bank-rules';
        const isGeneralOffice = article.id === 'general-office-commercial-unit-as-housing-mortgage-and-tax-risks';
        const isExpatMortgage = article.id === 'expat-overseas-income-buying-house-in-taiwan-mortgage-guide';
        const isInheritWithMortgage = article.id === 'inheriting-house-with-existing-mortgage-and-estate-tax-guide';
        const isJobChangeMortgage = article.id === 'job-change-probation-parental-leave-mortgage-approval-guide';
        const isCondoHoaEvCharger = article.id === 'condo-hoa-management-fee-ev-charger-and-reserve-fund-guide';
        const isMinorChildHouse = article.id === 'buying-house-under-minor-child-name-gift-tax-and-mortgage-guide';
        const isFarmhouseMortgage = article.id === 'farmhouse-agricultural-land-and-hillside-mortgage-rules-guide';
        const isContractCancel = article.id === 'home-purchase-contract-cancellation-cooling-off-period-penalty-guide';
        const isLuxuryCap40M = article.id === 'luxury-housing-mortgage-cap-40-million-threshold-guide-2026';
        const isLandIncrementTax = article.id === 'land-value-increment-tax-once-in-lifetime-vs-one-house-guide';
        const isRenovationPermit = article.id === 'interior-renovation-permit-rules-fines-and-costs-guide-2026';
        const isSeniorAgeMortgage = article.id === 'senior-age-50-60-mortgage-approval-and-years-limit-guide';
        const isHomeFireEarthquake = article.id === 'home-fire-and-earthquake-insurance-mortgage-guide-2026';
        const isRealPriceReg = article.id === 'real-price-registration-2-0-price-manipulation-and-parking-calc-guide';
        const isNimbyValuation = article.id === 'nimby-facilities-property-valuation-and-mortgage-impact-guide';
        const isPresaleDelay = article.id === 'presale-delayed-handover-compensation-and-cancellation-guide';
        const isBuyWithTenant = article.id === 'buying-house-with-existing-tenant-lease-and-mortgage-guide';
        const isUnmarriedCouple = article.id === 'unmarried-couple-joint-house-purchase-and-registration-guide';
        const isBuyDirectOwner = article.id === 'buy-house-directly-from-owner-fsbo-escrow-and-mortgage-guide';
        const isMortgageDefaultRescue = article.id === 'mortgage-default-and-hardship-relief-rescue-guide-2026';
        const isFloorSelection = article.id === 'buying-house-floor-selection-traps-and-valuation-guide';
        const isCoOwnedProperty = article.id === 'co-owned-inherited-property-sale-and-mortgage-rejection-guide';
        const isSocialHousingLandlord = article.id === 'social-housing-landlord-tax-breaks-and-rent-subsidy-guide-2026';
        const isDivorceProperty = article.id === 'divorce-property-division-and-mortgage-guarantor-removal-guide';
        const isTownhouseVsCondo = article.id === 'townhouse-vs-condo-apartment-30-year-cost-and-mortgage-guide';
        const isHomeBusinessReg = article.id === 'home-business-registration-tax-and-new-youth-mortgage-traps';
        const isEarnestOfferEscrow = article.id === 'earnest-money-vs-offer-letter-and-escrow-protection-guide';
        const isReverseMortgage = article.id === 'reverse-mortgage-elderly-retirement-vs-downsizing-etf-guide';
        const isUrbanRenewal = article.id === 'urban-renewal-and-old-building-reconstruction-mortgage-guide';
        const isPublicAreaParking = article.id === 'high-public-area-ratio-and-parking-space-mortgage-traps';
        const isForeclosureAuction = article.id === 'foreclosure-auction-house-mortgage-and-eviction-risks-guide';
        const isSeaSandLeakage = article.id === 'sea-sand-house-leakage-warranty-and-mortgage-rejection-guide';
        const isIllegalConstruction = article.id === 'illegal-construction-rooftop-balcony-extension-mortgage-risks';
        const isBuyVsRent = article.id === 'buy-vs-rent-house-30-year-asset-comparison-simulator';
        const isPresaleEscrow = article.id === 'presale-escrow-trust-guarantee-unfinished-building-protection';
        const isEarlyRepayment = article.id === 'mortgage-early-repayment-shorten-term-vs-lower-monthly-payment';
        const isHauntedHouse = article.id === 'haunted-house-unnatural-death-legal-definition-and-mortgage-risks';
        const isOldHouseRenovation = article.id === 'old-house-renovation-costs-per-ping-and-budget-traps-guide';
        const isInspection = article.id === 'house-inspection-costs-checklist-and-defect-guide';
        const isPresaleLayout = article.id === 'presale-custom-layout-change-costs-and-traps-guide';
        const isHouseEquity = article.id === 'house-equity-loan-refinance-second-mortgage-comparison-2026';
        const isRepurchaseTax = article.id === 'repurchase-tax-refund-house-and-land-tax-complete-guide';
        const isSalaryAffordability = article.id === 'how-much-salary-to-buy-15-million-house-mortgage-affordability';
        const isPresaleClosingFees = article.id === 'presale-house-closing-escrow-attorney-fee-breakdown-and-traps';
        const isNewYouthFormula = article.id === '2026-new-youth-mortgage-rate-limit-and-monthly-payment-formula';
        const isDownPaymentGuide = article.id === 'how-much-down-payment-needed-with-hidden-costs-calculator';
        const isNewYouth = article.id === 'new-youth-mortgage-3-0-complete-guide';
        const isSeventhWave = article.id === 'seventh-wave-credit-control-inherited-property-and-grace-period-rules';
        const isPersonalLoan = article.id === 'personal-loan-for-down-payment-risks-and-dbr22-guide';
        const isRetainage = article.id === 'presale-handover-retainage-5-percent-inspection-dispute-guide';
        const isPresaleTransfer = article.id === 'equalization-of-land-rights-presale-contract-transfer-exceptions';
        const isSuperficies = article.id === 'superficies-vs-usufruct-housing-mortgage-risks';
        const isHouseTax = article.id === 'house-tax-2-0-single-owner-household-registration-guide';

        let articleFaqs = [
          {
            '@type': 'Question',
            'name': '1000萬房貸一個月要還多少錢？',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': '以2026年利率約2.185%、30年期無寬限期試算，每月本息平均攤還約37,890元；若採新青安1.775%、30年期，每月繳約35,847元。'
            }
          }
        ];

        if (isStockPledge) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '用券商「股票質押」借出 300 萬付買房頭期款，會上聯徵被銀行拒貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '銀行審查對保前 3~6 個月自備款存摺金流時，若發現大筆借貸資金匯入充當頭期款（包含股票質押、信貸或保單借款），可能被認定為借錢買房而砍成數、拉高利率或拒貸；銀行端質押更會直接計入負債比。'
              }
            },
            {
              '@type': 'Question',
              'name': '股票質押付買房頭期款，台股跌幾 % 會被追繳斷頭？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '拿 500 萬股票借滿 6 成（300 萬），初始維持率 166.7%，台股跌 22% 即觸及 130% 追繳令；建議初始維持率應守 250% 以上並留足緊急現金預備金。'
              }
            },
            {
              '@type': 'Question',
              'name': '存股族買房缺頭期款，「直接賣掉 0050」跟「股票質押不賣股」哪個比較划算？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '多數首購族建議部分賣股鎖利並預留現金緩衝，避免 2.5%~3.2% 質押利息與股災斷頭雙殺風險，並確保房貸金流乾淨順利核貸。'
              }
            }
          ];
        } else if (isGeneralOffice) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '「一般事務所」便宜市價 2 成買來自住，可以申請新青安 1.775% 與 40 年房貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '完全不行！新青安限合法住宅用途，一般事務所商業貸款通常僅核貸 6~7 成、年限 20~30 年且利率加碼 0.2%~0.6%。'
              }
            },
            {
              '@type': 'Question',
              'name': '建商或代銷說「一般事務所交屋後大家都在住沒關係」，會有罰則嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依《建築法》第 73 條與第 91 條，未經核准擅自將一般事務所二次施工改作住宅使用，遭檢舉將面臨 6 萬至 30 萬元罰鍰並限期恢復原狀或強制拆除。'
              }
            },
            {
              '@type': 'Question',
              'name': '買一般事務所但純粹自住不開公司，房屋稅與地價稅會被課重稅嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '預設按營業用房屋稅 3.0% 與一般地價稅課徵，須設籍且實際純自住無營業登記並經稅捐處勘查核准後，方能申請改課自住優惠稅率。'
              }
            }
          ];
        } else if (isExpatMortgage) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '長年在美國、日本或新加坡工作，在台灣完全沒勞保薪轉，回台買房能辦房貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '可以！大型外商與國際化民營銀行可接受海外報稅單（美國 W-2、日本源泉徴収票、新加坡 IR8A）、英文聘書與近 6~12 個月外幣對帳單，折算台幣打 7~8 折認列收入，有機會核貸 7~8 成。'
              }
            },
            {
              '@type': 'Question',
              'name': '把海外工作多年的存款匯回台灣買房，會被台灣國稅局追稅補繳綜合所得稅嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '歷年海外累積之本金匯回免稅；僅當年度新增海外所得須計入最低稅負制（未滿 100 萬免申報、扣除 750 萬免稅額後超額課 20%，國外已繳稅款可扣抵）。'
              }
            },
            {
              '@type': 'Question',
              'name': '外派海外想買房，可以直接把國外帳戶的錢匯進「台灣父母或配偶帳戶」請他們代付嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '切勿如此！易被認定為現金贈與遭課 10% 贈與稅。應遵循同名匯同名原則，由自己海外帳戶匯回自己台灣外幣帳戶後再付入履保專戶。'
              }
            }
          ];
        } else if (isInheritWithMortgage) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '父母過世留下還有房貸的房子，銀行會立刻抽銀根查封嗎？能先辦繼承過戶嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不會立刻查封，地政繼承過戶亦不受抵押權影響。惟原扣款帳戶於死亡通報後會凍結，繼承人須於 1 個月內主動聯絡銀行改由臨櫃匯款維持正常繳息，再辦理債務承擔換約。'
              }
            },
            {
              '@type': 'Question',
              'name': '繼承父母留下的房屋時，尚未繳清的銀行房貸可以拿來扣除遺產稅嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依《遺產及贈與稅法》第 17 條可 100% 全額自遺產總額扣除，務必向原貸款銀行申請截至死亡當日之房貸餘額證明書併同報稅。'
              }
            },
            {
              '@type': 'Question',
              'name': '繼承帶房貸房屋，最容易逾期遭重罰的法定死線是多久？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '負債大於資產應於知悉繼承起 3 個月內聲請拋棄繼承；決定繼承者須於死亡日起 6 個月內完成遺產稅申報與地政繼承登記。'
              }
            }
          ];
        } else if (isJobChangeMortgage) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買房對保前剛換工作、還在 3 個月試用期，銀行一定會拒貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不一定！同產業無縫跳槽上市櫃或百大外商且空窗期短者，許多銀行可合併採計前職年資，備齊勞保異動明細、錄取通知、前兩年扣繳憑單與資產證明仍有機會核貸 8 成。'
              }
            },
            {
              '@type': 'Question',
              'name': '正在申請「育嬰留職停薪」領 8 成育嬰津貼，可以自己申辦新青安或一般房貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '絕大多數銀行不採計育嬰津貼為常態收入，建議改由在職配偶擔任借款人，或附上原公司復職證明並由在職配偶擔任保證人併計家庭總所得。'
              }
            },
            {
              '@type': 'Question',
              'name': '銀行已經核准房貸也完成對保簽約，在撥款前可以立刻提離職嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '千萬不可！銀行撥款前 1~3 天常會再次撥前照會或查核勞保，若發現已離職退保恐遭緊急凍結撥款導致交屋違約，務必等撥款入帳後再離職。'
              }
            }
          ];
        } else if (isCondoHoaEvCharger) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買中古大樓交屋後，才發現前屋主欠繳管理費，新屋主一定要幫忙付嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依法不當然移轉給買方，但簽約應明訂交屋日前費用由賣方結清，交屋日請代書查驗管委會無欠費證明並自履保尾款扣除欠額以防遭社區刁難。'
              }
            },
            {
              '@type': 'Question',
              'name': '買房看屋時要怎麼快速判斷「社區管委會與財務」健不健康？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '務必查閱電梯公告欄之最新社區財務收支報表，確認每月經常性收支為正結餘且公共基金餘額充足（中型社區建議至少 300 萬至 500 萬元以上）。'
              }
            },
            {
              '@type': 'Question',
              'name': '買了獨立權狀平面車位，想裝電動車充電樁可以不理會管委會直接施工嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不行！線路須經過社區公共管道與配電室，依法須經管委會或區權會同意，購買中古屋前應先確認社區是否已通過充電樁管理辦法或台電專設一戶 EMS 系統。'
              }
            }
          ];
        } else if (isMinorChildHouse) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '父母出錢買房直接登記在「未成年子女」名下，贈與稅是按市價還是公告現值算？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依《遺產及贈與稅法》第 5 條屬視同贈與，贈與金額按土地公告現值加房屋評定標準價格計算，但未來子女賣房適用房地合一稅 2.0 時成本亦僅認列該低現值，恐遭課數百萬元重稅。'
              }
            },
            {
              '@type': 'Question',
              'name': '房子登記在未滿 18 歲的未成年小孩名下，可以向銀行申請房貸或新青安嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '99% 銀行無法承作！新青安限滿 18 歲成年人申貸，商業銀行亦因未成年人無收入拒貸，且父母代繳房貸本息將計入當年度贈與額度。'
              }
            },
            {
              '@type': 'Question',
              'name': '買房登記在小孩名下後，萬一父母臨時缺錢想拿去增貸或賣掉可以嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依《民法》第 1088 條非為子女利益不得處分，銀行幾乎 100% 拒絕以未成年子女名下房產替父母增貸，出售過戶亦須切結確為子女利益。'
              }
            }
          ];
        } else if (isFarmhouseMortgage) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買「農舍」或「純農地」可以向一般商業銀行或用新青安辦 8 成房貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '幾乎不行！商業銀行多數拒貸且不適用新青安方案，實務主力核貸管道為當地鄉鎮市農會信用部，合法農舍約可貸 6~7 成、利率約 2.5%~3.2%、年限 15~20 年。'
              }
            },
            {
              '@type': 'Question',
              'name': '現在買農舍一定要有「農民身分」才能過戶嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '購買 2015 年 9 月後新建或移轉之農舍原則上須具農民資格並經縣府農業處核准；民國 89 年修法前興建之老農舍門檻較寬鬆，但屋齡高導致貸款年限偏短。'
              }
            },
            {
              '@type': 'Question',
              'name': '買了合法農舍後，可以在旁邊空地鋪水泥做烤肉庭院或搭鐵皮車庫嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不行！農舍以外 90% 農地須維持農地農用，違法鋪設水泥庭院或蓋違建車庫最高罰 6 萬至 30 萬元並強制拆除，且喪失農地免稅資格並導致銀行拒貸。'
              }
            }
          ];
        } else if (isContractCancel) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '預售屋剛簽約後悔了，但代銷現場叫我簽了「放棄 5 天契約審閱期」，還能全額退訂嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依《消保法》第 11-1 條，預售屋審閱期至少 5 日且拋棄審閱期之定型化條款無效；能舉證當日遭催促簽約者應於 5~7 天內寄發存證信函並向消保官申訴爭取全額退費。'
              }
            },
            {
              '@type': 'Question',
              'name': '買預售屋已過審閱期後悔解約，建商真的可以追討「房地總價 15%」違約金嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '法定上限最高 15% 且不得超過買方已繳價款總額；若剛簽約不久建商無實質損害，買方可依《民法》第 252 條訴請法院酌減違約金。'
              }
            },
            {
              '@type': 'Question',
              'name': '買中古屋簽完買賣契約才後悔不買，適用消保法「5 天審閱期」嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不適用！一般個人屋主非企業經營者，買方反悔恐遭沒收簽約金，應檢視瑕疵或貸款不足解約條款，或依《民法》第 252 條酌減標準協商和解。'
              }
            }
          ];
        } else if (isLuxuryCap40M) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '2026 央行「高價住宅（豪宅限貸令）」各縣市門檻是多少？首購也會被砍成 3 成嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '台北市 7,000 萬元以上、新北市 6,000 萬元以上、其餘縣市（桃園新竹台中台南高雄等）一律 4,000 萬元以上，不論首購或換屋貸款成數最高僅 3 成且無寬限期。'
              }
            },
            {
              '@type': 'Question',
              'name': '我買台中房子成交合約寫 3,950 萬，但銀行鑑價超過 4,000 萬，會被當成豪宅砍到 3 成嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '會！央行認定採買賣合約總價與銀行鑑價兩者取其高，只要任一項達 4,000 萬元以上即受豪宅限貸 3 成管制，簽約前務必先找銀行初估鑑價。'
              }
            },
            {
              '@type': 'Question',
              'name': '為了避開 4,000 萬豪宅線，可以把房子跟兩個車位「拆成兩份合約」分別購買嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不行！同一建物門牌併同購置之法定車位依法必須與房屋合併計算總價，合法做法應為減少購買車位數或改買無灌水裝潢空屋以確實低於門檻。'
              }
            }
          ];
        } else if (isLandIncrementTax) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '賣房申請土地增值稅 10% 自用優惠，「一生一次」跟「一生一屋」最大的差別是什麼？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '一生一次限用 1 次、無設籍年限與戶數限制（前 1 年無出租營業）；一生一屋不限次數但須先用完一生一次，且須名下僅此一屋、連續持有設籍滿 6 年且前 5 年無出租營業。'
              }
            },
            {
              '@type': 'Question',
              'name': '先生已經用過「一生一次」土增稅優惠，賣先生名下的老房子還能怎麼合法省稅？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '若太太尚未用過一生一次，可先辦理免贈與稅且暫不課徵土增稅之夫妻贈與過戶給太太，符合設籍與前 1 年無出租營業條件後由太太名義出售申請 10% 優惠稅率。'
              }
            },
            {
              '@type': 'Question',
              'name': '為了換屋賣掉老家繳了 100 萬土增稅，聽說可以申請「重購退稅」全額退回來是真的嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '是真的！2 年內完成自用住宅重購且新屋土地現值超過原屋出售現值減去土增稅餘額者，可申請退還土增稅，惟新屋須設籍自住列管滿 5 年。'
              }
            }
          ];
        } else if (isRenovationPermit) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '我買的是 15 層大樓的 3 樓，裝潢做木作天花板和改隔間，需要申請「室內裝修許可證」嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '需要！法規係以整棟建物總樓層 6 樓（含）以上認定，動到固定天花板、牆面裝修、逾 1.2 公尺固定隔屏或變更隔間牆皆強制申請，違者最高罰 6 萬至 30 萬元並勒令停工。'
              }
            },
            {
              '@type': 'Question',
              'name': '住在 6 樓以上電梯大樓，做哪些「輕裝潢」可以合法不用申請室內裝修許可證？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '全室油漆、貼壁紙、鋪設超耐磨或 SPC 地板、窗簾燈具、無天花板明管設計、擺放活動家具及不移位管線之廚具衛浴更換，皆屬合法免申請輕裝潢。'
              }
            },
            {
              '@type': 'Question',
              'name': '申請一次住宅「室內裝修許可證」大概需要多少費用與時間？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '90 坪以下住家採簡易審查行情約 5 萬至 9 萬元、耗時 2 至 4 週；若涉 11 樓以上變更消防灑水頭或大坪數兩階段審查，費用約 10 萬至 18 萬元且需 1.5 至 2.5 個月。'
              }
            }
          ];
        } else if (isSeniorAgeMortgage) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '55歲或60歲買房，受限銀行「年齡＋年限≦75」真的只能貸 15~20 年嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不一定！大型民營銀行、壽險房貸與農漁會普遍可放寬至年齡加年限 80~85，若搭配穩定薪轉之成年子女作保或成為財管 VIP 客戶，55~60 歲仍有機會爭取 25~30 年期房貸。'
              }
            },
            {
              '@type': 'Question',
              'name': '已經退休沒有公司薪轉，銀行會直接拒貸嗎？可以拿什麼當財力證明？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不會直接拒貸！銀行認列公教月退俸、勞保老年年金、上市櫃股票與 ETF 股利憑單、存放滿 6 個月定存單、儲蓄險保單價值及名下房產合法租約與租金入帳存摺作為財力證明。'
              }
            },
            {
              '@type': 'Question',
              'name': '50~60歲買房，銀行要求我加保「房貸壽險」才能放寬年限，一定要買嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不需要！金管會嚴禁銀行以投保房貸壽險作為核貸搭售條件，高齡投保房貸壽險保費極高，若資產充裕可直接拒絕搭售。'
              }
            }
          ];
        } else if (isHomeFireEarthquake) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '辦房貸一定要買「住宅火災及地震基本險」嗎？可以自己上網投保不跟銀行買嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '房貸契約強制投保直至繳清為止，但可拒絕銀行指定產險公司，自行於產險官網線上投保享優惠，只要將抵押權人填寫為貸款銀行並回傳保單即可。'
              }
            },
            {
              '@type': 'Question',
              'name': '房貸綁定的「基本地震險」如果遇上大地震牆壁龜裂、裝潢毀損有理賠嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '沒有！基本地震險僅於房屋全損（倒塌或紅單拆除）時理賠最高 150 萬元，想保障牆壁龜裂、磁磚剝落與裝潢需額外加保輕損地震險。'
              }
            },
            {
              '@type': 'Question',
              'name': '地震把有房貸的房子震垮全倒，基本地震險理賠的 150 萬元會進屋主口袋嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '因抵押權人條款，150 萬元理賠金會優先給付貸款銀行沖抵剩餘房貸本金（僅 20 萬元臨時住宿費給屋主），不足清償之房貸仍須繼續償還。'
              }
            }
          ];
        } else if (isRealPriceReg) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '看實價登錄 2.0 查房價，為什麼一定要「自己扣掉車位坪數」重算單價？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '車位坪數單價遠低於住宅本身，未扣除會導致單價失真或受壓低車位價灌高房價手法誤導。正確公式為：（總價－合理車位行情）÷（總坪數－車位坪數）。'
              }
            },
            {
              '@type': 'Question',
              'name': '實價登錄備註欄寫了哪些字眼，代表這筆高價紀錄有灌水水分不能照單全收？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '須排除或折減含裝潢家具家電、預售屋解約註記、親友員工特殊交易、含頂加增建大露台及含高額附贈折讓等 5 類異常紀錄。'
              }
            },
            {
              '@type': 'Question',
              'name': '用實價登錄算出合理行情後，買中古屋第一次出價應該從幾折開始談？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '建議排除異常值算出扣車位中位數並依樓層屋況微調後，第一口從合理行情 90%~93% 試探出價，最高底線不宜超過近期合理最高實登價 103%~105% 以免銀行鑑價不足。'
              }
            }
          ];
        } else if (isNimbyValuation) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '房子旁邊有福地（公墓）、加油站或私人宮廟，銀行房貸成數真的會被砍嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '會！銀行現勘若發現物件緊鄰福地殯葬設施、正隔壁為加油站或同棟一樓為私人神壇，常列為高抗性物件將成數下修至 6~7 成，部分銀行甚至直接拒貸。'
              }
            },
            {
              '@type': 'Question',
              'name': '買在高架橋旁邊或屋內式變電所附近，銀行鑑價會大打折嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '與高架橋面齊平之低樓層（約 3~6 樓）銀行鑑價常減價 3%~8%，12 樓以上影響較小；現代屋內式密閉變電所多可正常核貸 8 成，但仍應提前初估確認鑑價金額。'
              }
            },
            {
              '@type': 'Question',
              'name': '房仲提供的《不動產說明書》沒有寫到有嫌惡設施，就代表附近一定沒有嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不一定！現行法規僅強制揭露周邊半徑 300 公尺內之特定嫌惡設施，買方應自行以衛星地圖檢視半徑 1 公里環境並於不同時段實地勘查。'
              }
            }
          ];
        } else if (isPresaleDelay) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '預售屋建商發公文說「因為缺工缺料」要延遲交屋一年，真的可以免賠嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不行！台灣法院與消保實務均認定缺工缺料與原物料上漲屬建商商業經營風險，絕非不可抗力免責事由，建商仍須按日賠償法定遲延利息。'
              }
            },
            {
              '@type': 'Question',
              'name': '預售屋延遲交屋的「每日萬分之 5」遲延利息怎麼算？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '公式為「買方已繳所有房地價款 × 0.0005 × 逾期天數」，換算年息高達 18.25%，買方可依法要求於交屋尾款中全額折抵扣款。'
              }
            },
            {
              '@type': 'Question',
              'name': '預售屋建商延遲超過多久，買方可以要求「無條件解約退房」並討違約金？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依《預售屋買賣定型化契約》，建商無正當理由逾期超過 3 個月仍未取得使用執照即視同違約，買方得解除契約並請求最高房地總價 15% 之違約金。'
              }
            }
          ];
        } else if (isBuyWithTenant) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買下「帶租約」的中古屋，過戶拿到權狀後可以叫原房客搬走嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '原則上不行！依《民法》第 425 條買賣不破租賃，5 年內定期租約過戶後對新屋主依然有效，僅超過 5 年未公證長約或不定期租約不受拘束。'
              }
            },
            {
              '@type': 'Question',
              'name': '買「帶租約」的房子，可以申請 2026 新青安 1.775% 房貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '絕對不行！新青安嚴格限定本人自住不得出租，帶租約交屋不僅銀行現勘會拒貸，事後查獲更會撤銷補貼追繳利息；想辦新青安務必約定騰空點交。'
              }
            },
            {
              '@type': 'Question',
              'name': '買帶租約的房子，原本房客繳給前屋主的「2 個月押金」怎麼辦？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '交屋時應請代書直接從賣方尾款扣除押金轉交新屋主保管，按日拆分當月租金並由買賣雙方與房客簽署租賃權及押金移轉確認書。'
              }
            }
          ];
        } else if (isUnmarriedCouple) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '未婚情侶一起買房，應該「共同持有」還是「單獨登記在一人名下」比較好？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '最推薦單獨登記在收入與信用較佳的一方名下，並同步幫未登記方辦理地政預告登記及簽署書面合資購屋協議書，兼顧保留另一半新青安首購資格與防止私自偷賣抵押。'
              }
            },
            {
              '@type': 'Question',
              'name': '沒結婚但幫另一半出了一半頭期款，辦「預告登記」要花多少錢？真的不能偷賣嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依《土地法》第 79 條之 1，向地政事務所辦理預告登記免政府規費；註記後未經未登記方書面同意與印鑑證明，登記名義人無法私自出售、贈與或設定抵押權。'
              }
            },
            {
              '@type': 'Question',
              'name': '情侶單獨登記買「新青安房貸」，另一半每個月轉帳分攤房貸會被當成違規出租嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '只要登記名義人本人實際設籍自住即符合規定，但另一半每月轉帳備註應寫家用分攤或合資款，切勿備註房租以免觸發公股銀行大數據稽查誤判為違規出租。'
              }
            }
          ];
        } else if (isBuyDirectOwner) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '不透過房仲、直接跟「屋主自售」買房，自己也能辦銀行「價金履約保證」嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '可以！透過合格執業地政士（代書）即可向銀行體系建經公司開立獨立價金履約保證專戶，費用同樣為成交總價萬分之 6（買賣各半），能 100% 保障過戶點交前之價金安全。'
              }
            },
            {
              '@type': 'Question',
              'name': '買屋主自售房子，如果屋主堅持用他認識的代書怎麼辦？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '買方支付過戶代書費原則上有權指定代書；若屋主堅持使用其認識代書，買方應多花約 6,000~10,000 元聘請自己的協辦代書（雙代書制）共同審約核證與監督履保入帳。'
              }
            },
            {
              '@type': 'Question',
              'name': '屋主自售合約寫「現況交屋」，交屋後發現嚴重漏水或海砂屋還能求償嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '可以！依《民法》物之瑕疵擔保規定，屋主對刻意隱瞞之重大瑕疵仍須負 5 年瑕疵擔保責任（發現後 6 個月內通知），簽約前務必要求親簽《建物現況確認書》。'
              }
            }
          ];
        } else if (isMortgageDefaultRescue) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '房貸突然繳不出來，遲繳幾天會上聯徵信用不良？多久會被法院拍賣？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '遲繳 1~7 天內補款通常不上聯徵；遲繳滿 30 天將報送聯徵逾期紀錄；遲繳滿 90 天銀行可行使加速條款列報呆帳並聲請查封拍賣，通常 6~12 個月內進入強制拍賣程序。'
              }
            },
            {
              '@type': 'Question',
              'name': '失業或寬限期剛到繳不起房貸，可以直接找原銀行申請「展延寬限期」嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '可以！務必在尚未上聯徵遲繳前至少 1 個月攜帶失業或變故證明主動聯繫原銀行申請暫緩還本 1~2 年或拉長剩餘年限回 30 年，正常契約變更不傷聯徵且月付金可降幅近半。'
              }
            },
            {
              '@type': 'Question',
              'name': '房子被銀行聲請法院拍賣後，是不是欠銀行的房貸就一筆勾銷兩清了？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不是！台灣房貸為無限追索權債務，若強制拍賣賤賣所得不足清償房貸本息與違約金，差額銀行可換發債權憑證強制扣押薪資 1/3，故自行降價急售止血遠勝遭拍賣。'
              }
            }
          ];
        } else if (isFloorSelection) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買大樓 2 樓真的會爆屎管淹水嗎？新建案還會有這個問題嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '屋齡 15 年以上老舊大樓多在 2 樓天花板管線轉折，較易發生阻塞倒灌；但近 10 年新建案多將主幹管改至 B1 地下室轉折並為 2 樓做獨立排污管，簽約前查驗管線竣工圖即可確認。'
              }
            },
            {
              '@type': 'Question',
              'name': '高樓層大樓的「中繼水箱層」大概在幾樓？哪一層最吵？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '超過 15 層（逾 50 公尺）之高層大樓多將中繼水箱與加壓馬達設於 12~15 樓，受低頻震動噪音與潮濕影響最大的是中繼層的正上方與正下方兩層樓。'
              }
            },
            {
              '@type': 'Question',
              'name': '買 4 樓或車道上方戶，銀行房貸成數會被砍嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不會影響貸款成數上限（優質首購照樣可貸 8 成），但銀行鑑價系統會套用約 2%~5% 的樓層減價調整率；只要成交總價已反映折讓，銀行鑑價即可足額核貸。'
              }
            }
          ];
        } else if (isCoOwnedProperty) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '兄弟姊妹共同繼承老家房子，有一個人死不肯簽名賣掉怎麼辦？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '只要同意出售的共有人滿足《土地法》第 34 條之 1 門檻（人數與持分雙過半，或合計持分逾 2/3），即可合法發動多數決強賣整棟房屋，經書面通知給予 15 天優先購買權後即可過戶並提存其價金於法院。'
              }
            },
            {
              '@type': 'Question',
              'name': '如果只有兩個兄弟各持分 1/2（人數沒過半），想賣老家變現怎麼辦？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '任何一位共有人皆可依《民法》第 824 條向法院提起分割共有物訴訟。因單棟房屋無法原物分割，法院通常會判決「變價分割」，公開拍賣後按持分比例分配現金。'
              }
            },
            {
              '@type': 'Question',
              'name': '拿自己繼承的「1/3 房屋持分權狀」可以去銀行辦房貸借錢嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '99% 公私立銀行因產權不完整會直接拒貸。最佳解方是由承接手足簽訂買賣合約買斷 100% 完整產權，透過代書同步辦理過戶與一般低利房貸（約 2.2%）撥款給其他手足。'
              }
            }
          ];
        } else if (isSocialHousingLandlord) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '房東可以在租約裡寫「禁止房客申請 300 億租金補貼」或要求漲租轉嫁稅金嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不行！依內政部住宅租賃定型化契約規定，禁止申請補貼、禁止入籍或轉嫁房東稅賦之特約依法絕對無效，若房東以此威脅扣押金或漲租，最高可處 30 萬至 50 萬元罰鍰。'
              }
            },
            {
              '@type': 'Question',
              'name': '房客申請租金補貼後，房東變成「公益出租人」可以省下多少稅？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '公益出租人享每屋每月 15,000 元綜所稅免稅額（超出部分再扣 43% 費用）、房屋稅由囤房稅 2.0 最高 4.8% 直降為 1.2%、地價稅降回千分之 2；加入社宅包租代管扣除額更達 60% 並享每年最高 1 萬元修繕補助。'
              }
            },
            {
              '@type': 'Question',
              'name': '我買的是「新青安房貸」房子，如果加入社宅包租代管或當公益出租人會被追稅撤銷嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '絕對會！新青安嚴限借款人本人自住不得任何形式出租，房客申請租金補貼將觸發跨部會大數據稽查，銀行將立刻撤銷政府 0.375% 補貼、追繳已領補貼息並改按一般利率計息。'
              }
            }
          ];
        } else if (isDivorceProperty) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '婚前付頭期款買房，但婚後一起繳了 10 年房貸，離婚房子怎麼分？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '在法定財產制下，婚前買的房子產權與自然增值仍屬於原買受人，但依《民法》第 1030-2 條，婚後用婚後所得清償的「房貸本金總額」須納入婚後財產計算剩餘財產差額分配，另一半原則上可請求該婚後已還本金差額的一半現金找補。'
              }
            },
            {
              '@type': 'Question',
              'name': '離婚協議書寫好房子過戶給對方，怎麼做才能免繳贈與稅與土增稅？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '在《離婚協議書》載明該房產移轉係履行《民法》第 1030-1 條「夫妻剩餘財產差額分配請求權」之給付，或在正式辦理離婚登記前以「夫妻贈與」完成過戶，皆可依法免課贈與稅並申請不課徵土增稅，同時延續原始取得成本。'
              }
            },
            {
              '@type': 'Question',
              'name': '離婚協議寫好房貸由對方繳，但我是原本的連帶保證人，銀行不肯解除怎麼辦？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '離婚協議書對銀行無法律拘束力。最徹底的做法是由承接房子的一方憑個人財力向原銀行申請換約塗銷保人，或直接向另一家銀行辦理「單獨名義轉貸」，以新房貸 100% 結清舊房貸。'
              }
            }
          ];
        } else if (isTownhouseVsCondo) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '透天厝不用繳管理費，持有 30 年真的比電梯大樓省錢嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '兩者 30 年總持有與修繕成本幾乎打平！大樓 30 年管理費約 144 萬元，但透天因坪數較大初始裝潢冷氣多出約 100 萬，加上頂樓防水與外牆拉皮等大修繕須全額自費（約 120 萬元），選擇關鍵應在土地保值性與生活便利性。'
              }
            },
            {
              '@type': 'Question',
              'name': '透天厝土地持分這麼大，為什麼申請銀行房貸有時候反而貸不到 8 成？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '常見原因包含：臨路不足 4 米狹巷或私設道路無持分、屋齡逾 35~40 年受限屋齡加年限內規、以及賣方將大量未保存登記違建增建灌入售價，但銀行對違建坪數鑑價一律計為 0 元，導致核貸成數縮水至 6~7 成。'
              }
            },
            {
              '@type': 'Question',
              'name': '家裡有買電動車打算裝充電樁，買透天跟買大樓差很多嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '透天厝自有車庫產權獨立，無須經管委會同意即可申請電表安裝充電樁；非新落成之電梯大樓則常因老社區管委會安全顧慮或電力容量不足難以加裝。'
              }
            }
          ];
        } else if (isHomeBusinessReg) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '把個人工作室或公司營業登記設在「新青安房貸」的自住房，會被取消補貼嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '風險極高！新青安房貸限本人自住不得出租或營業使用，經公股行庫大數據勾稽查獲設立公司行號稅籍，將被撤銷政府 0.375% 利息補貼、追繳已領補貼款項，並改回一般房貸利率。'
              }
            },
            {
              '@type': 'Question',
              'name': '自用住宅設公司營業登記，房屋稅跟地價稅會變貴幾倍？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '若未主動申請按實際面積比例課稅，房屋稅將由單一自住 1.0%（一般自住 1.2%）暴漲至營業用 3.0%（約 2.5~3 倍）；地價稅由自用千分之 2 暴漲至一般用地千分之 10 起跳（暴漲 5 倍以上）。'
              }
            },
            {
              '@type': 'Question',
              'name': '如果真的只能把公司設在家裡，要怎麼合法申請「1/6 最小面積比例」節稅？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '若僅在家用書房辦公、無招牌與實體門市，可主動向地方稅捐稽徵處申請「按實際營業面積比例課稅」，法定最低僅就該層樓 1/6 面積課徵營業稅率，其餘 5/6 仍保留自用住宅優惠稅率。'
              }
            }
          ];
        } else if (isEarnestOfferEscrow) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '看房議價一定要拿 10 萬現金下「斡旋金」嗎？可以改簽「要約書」嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不用！依據公平交易委員會與內政部規定，房仲在收取斡旋金前有法定義務告知買方有權自由選擇免付現金的《內政部版要約書》。但要約書一旦屋主簽名同意成交，契約即成立，買方若反悔違約最高可能賠償買賣總價 3% 的違約金。'
              }
            },
            {
              '@type': 'Question',
              'name': '付了斡旋金後還沒談成，可以臨時反悔退還全部 10 萬元嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '可以！只要在屋主尚未簽名承諾出售（尚未轉定）前或超過斡旋有效期限仍未成交，買方隨時有權書面通知房仲撤回議價委託，房仲依法必須全額無息退還斡旋金。'
              }
            },
            {
              '@type': 'Question',
              'name': '買中古屋一定要花錢辦「價金履約保證」嗎？費用誰出？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '強烈建議辦理！履保手續費為成交總價萬分之 6（0.06%），通常買賣雙方各半負擔。所有價金在房子過戶並點交給買方前均鎖在銀行獨立信託專戶，能 100% 防止屋主一屋二賣或遭查封捲款。'
              }
            }
          ];
        } else if (isReverseMortgage) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '2026 年申請「以房養老」（逆向抵押房貸）需要幾歲？利率和成數多少？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '各大公股銀行多要求借款人年滿 60 歲或 65 歲以上，貸款最高成數約銀行鑑價金額 5~7 成，最長期限 30 年（或年齡加年限達 95 歲），2026 年參考年利率約 2.35% ~ 2.75%。借款人存活期間無需償還本金與現金利息，每月固定領取生活費。'
              }
            },
            {
              '@type': 'Question',
              'name': '為什麼辦了以房養老，過了幾年後每個月實領的生活費越來越少？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '因為每月銀行撥款會計入累計本金按月計息，並直接從次月撥款中內扣利息。為避免生活費被利息吃光，銀行設有「利息內扣上限為每月撥款金額 1/3」的保護條款，超出部分掛帳留待未來處分房子時一併結清。'
              }
            },
            {
              '@type': 'Question',
              'name': '爸媽辦了以房養老過世後，房子會直接被銀行收走充公嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不會充公！房屋產權仍屬合法繼承人。子女可選擇清償實際已撥付的本金與累計利息取回房子，或出售房子清償欠款後，剩餘房屋增值價差全數歸子女所有。'
              }
            }
          ];
        } else if (isUrbanRenewal) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買 40 年雙北老公寓等都更或危老重建，真的還能「室內一坪換一坪還送車位」嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '2026 年僅剩少數新屋單價 130 萬以上的蛋黃精華區有機會談成。因目前營造造價飆破每坪 22~28 萬，非蛋黃區新屋賣價若低於每坪 65~70 萬，地主多半只能舊權狀換新權狀（扣公設後室內變小），或自掏腰包補貼數百萬元找補差價。'
              }
            },
            {
              '@type': 'Question',
              'name': '「都市更新（都更）」跟「危老重建」最大差別在哪裡？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '都更需要較大基地面積（通常約 300 坪以上），走審議程序耗時 5~15 年，但只需約 80%~85% 多數同意即可依法處理釘子戶；危老重建無最小基地限制且 3~6 個月即可過件，但必須取得 100% 全體地主一致同意。'
              }
            },
            {
              '@type': 'Question',
              'name': '都更拆房子期間長達 3~4 年，原本背的房貸還要繼續繳嗎？誰付租金？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '最常見由建商透過信託專戶先行代償塗銷舊房貸，待完工交屋後再扣抵或重辦新房貸；拆建期間建商則依合約提供每戶每月約 2.5 萬~4.5 萬元的拆遷安置租金補貼。'
              }
            }
          ];
        } else if (isPublicAreaParking) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '權狀 35 坪的房子公設比 35%，為什麼室內空間感覺不到 20 坪？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '因為權狀坪數＝主建物＋附屬建物（陽台）＋大公＋小公。扣掉 35% 公設比後約剩 22.75 坪，若再扣除前後陽台約 2.5~3 坪，真正能踩在腳底下的室內實坪（主建物）通常只剩下 19.5~20 坪左右！建議看屋時一律用「(總價 - 車位價) ÷ (主建物 + 陽台)」計算真實室內單價。'
              }
            },
            {
              '@type': 'Question',
              'name': '「坡道平面車位」跟「機械車位」在銀行房貸鑑價差多少？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '坡道平面車位（坡平）被銀行視為最優質擔保品，鑑價足額 100% 認列且隨屋申請可享最高 8 成、30~40 年同房貸低利率。機械車位與倉儲式車塔因機電設備會隨屋齡折舊且轉手性差，銀行鑑價通常會直接打 7~8 折，甚至部分公股行庫只給保守估值。'
              }
            },
            {
              '@type': 'Question',
              'name': '如果單獨向建商或鄰居加購一個「獨立車位」，可以辦 8 成房貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '幾乎不行！沒有房屋主建物搭配的獨立車位，多數銀行完全拒貸。少數願意承作的銀行也視同「擔保信貸或週轉貸款」，核貸成數最多 5~6 成、還款年限僅 5~10 年，且利率高達 3.0%~4.5% 起跳。'
              }
            }
          ];
        } else if (isForeclosureAuction) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買法拍屋真的得在 7 天內繳清全額尾款嗎？籌不出來會怎樣？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '是的！依強制執行法規定，得標人現場繳交 20% 保證金後，必須在拍定次日起算「7 個日曆天內（含六日）」繳清剩餘 80% 尾款！若第 7 天無法全額入帳法院即宣告廢標；日後法院重拍若得標價低於你原本的出價，龐大價差與程序費將直接從你的 20% 保證金中沒收扣抵。'
              }
            },
            {
              '@type': 'Question',
              'name': '沒有上千萬現金怎麼買法拍屋？什麼是銀行「法拍代墊款」？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '因為 7 天內法院還沒發「不動產權利移轉證書」，一般房貸無法撥款，必須在「投標前 1~2 週」先找配合銀行預審「法拍代墊款（過橋貸款）」。得標後由銀行暫時無擔保代墊 7~8 成尾款入國庫，期間收取約 5%~7.5% 高利率及 1%~1.5% 代墊開辦費；待領到移轉證書辦妥過戶與抵押權設定後，即轉換成 2.2% 左右的一般低利房貸。'
              }
            },
            {
              '@type': 'Question',
              'name': '法拍公告寫「點交」跟「不點交」差在哪裡？新手可以買不點交嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '千萬不要！「點交」代表拍定過戶後若前屋主霸佔不搬，法院會派員強制開鎖清場；「不點交」代表查封前已有合法租約或第三人占有、持分產權，法院只賣產權絕不管趕人，常暗藏海蟑螂假租約或索討天價搬遷費，且多數銀行拒絕承作「不點交」物件代墊款。'
              }
            }
          ];
        } else if (isSeaSandLeakage) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買中古屋交屋半年後才發現漏水，賣方說過了保固期免責，真的嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '這是誤導！依《民法》第 365 條法定「物之瑕疵擔保責任」，買方在交屋起算「整整 5 年內」只要發現房屋既有滲漏水瑕疵，並於發現當下「6 個月內」以存證信函通知賣方，依然有權依法請求賣方賠償抓漏修繕費（減少價金）！若賣方故意油漆遮醜隱匿，求償時效更長達 15 年！'
              }
            },
            {
              '@type': 'Question',
              'name': '怎麼判斷家裡是不是海砂屋？氯離子超標能要求解約全額退費嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '海砂屋常見徵兆為天花板或樑柱水泥崩落、鋼筋嚴重生鏽膨脹外露。確認需委託合格土木技師公會進行「混凝土鑽心氯離子檢測」（CNS 3090 標準為 0.15 kg/m³）。若嚴重超標危及結構安全，法院實務穩定支持買方主張「解除契約，全額退還購屋價金並賠償裝潢與稅費損失」！'
              }
            },
            {
              '@type': 'Question',
              'name': '銀行房貸對海砂屋的鑑價與貸款成數會怎麼處理？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '各大公私立銀行授信系統皆建有各地建管處公告的「高氯離子（海砂屋）列管社區黑名單」。凡是列管在案之海砂屋，99% 銀行直接全面拒貸，極少數民間機構僅對土地持分核貸 3~4 成且利率破 4%。'
              }
            }
          ];
        } else if (isIllegalConstruction) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買頂樓加蓋、陽台外推的房子，會被建管處即報即拆嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '要看興建時間與樣態。六都多以基準日（如台北市民國84年1月1日）區分為既存違建與新違建。基準日後的新違建一律即報即拆；基準日前的既存違建雖列管緩拆，但若涉及公共安全（如頂加隔成3間以上套房、阻礙逃生動線或占用防火巷），或拆除後重新翻修擴建，將喪失緩拆資格列為優先強制拆除！'
              }
            },
            {
              '@type': 'Question',
              'name': '頂樓加蓋坪數銀行房貸鑑價會算進去嗎？打幾折？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '建物權狀沒有登記的違建坪數，法律上無所有權，銀行房貸抵押權無法設定。多數公私立銀行對違建的「房價單價估值為 0 元」；少數銀行僅象徵性給予每坪 1~2 萬元的造價殘值折算，且嚴格設有額度上限。買方若以包含違建溢價的總價簽約，核貸成數常從 8 成縮水至 5~6 成，必須準備大筆現金補足自備款！'
              }
            },
            {
              '@type': 'Question',
              'name': '頂樓加蓋或陽台外推發生火災，火險會理賠嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不會理賠！一般房貸投保的住宅火險與地震險，只理賠地政謄本登載的合法主建物與附屬建物。違建若未特別申報加保附屬未登記建物，保險公司依法一毛不賠。若因頂加私接電線走火延燒鄰居，屋主還須負擔全額民事賠償與公共危險、過失致死等重大刑責。'
              }
            }
          ];
        } else if (isBuyVsRent) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買房 30 年 vs 租屋存股 0050，長期誰的總資產多？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '在「100% 嚴格紀律投資且 30 年不中斷」的純數學假設下，租屋族將自備款 300 萬與初期租金差額全數定期定額投入 0050（以歷史年化 6.5% 計算），30 年終端股票資產可達約 3,850 萬元；而買 1,500 萬房產（年化增值 2.5%）30 年後淨房產約 3,140 萬元，租屋投資帳面多出約 700 萬。但現實中 95% 租屋族無法抗拒人性消費，房貸族反而透過「強迫儲蓄」確保了老後無貸款居所。'
              }
            },
            {
              '@type': 'Question',
              'name': '租房每個月只要 2.8 萬，買房要繳 4.5 萬，為什麼不租房就好？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '關鍵在於「通膨效應」！房貸金額是名目固定的，隨著薪資通膨與物價上漲，30 年間房貸實質壓力逐年遞減；但租金會隨通膨持續調漲（年增 2%~2.5%），30 年後原本 2.8 萬的租金將飆漲破 5 萬元。此外，買房繳款中約 73% 是在償還自己的本金（轉為房屋淨值），租金則是 100% 支付給房東的不可逆沉沒成本。'
              }
            },
            {
              '@type': 'Question',
              'name': '終身租屋老了真的會租不到房子嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '這是租屋族無法迴避的最大現實風險。台灣民間房東極度抗拒將房屋出租給 60~65 歲以上的單身長者，深怕發生孤獨死、跌倒失能或緊急救護糾紛，高齡租屋市場拒租率超過 80%。若老年無自用住宅，通常只能被迫退往偏鄉老舊套房或依賴高昂的自費安養長照機構。'
              }
            }
          ];
        } else if (isPresaleEscrow) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '預售屋履約保證 5 大機制中，哪一種在建商倒閉時能拿回 100% 現金？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '只有「價金返還保證」能 100% 拿回全部已繳價金！因為此機制規定在完工交屋前，建商完全不得動用買方繳納的任何一毛錢，全由銀行保管保證。但因建商無法提早取得營建周轉金，全台建案採用率低於 1%；市面最常見的「不動產開發信託」與「價金信託」建商可依進度請款，倒閉時帳戶餘額往往所剩無幾。'
              }
            },
            {
              '@type': 'Question',
              'name': '為什麼合約勾選了「價金信託」，建商倒閉捲款銀行卻不賠償？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '因為信託銀行的法定角色是「受託財產管理人」，不是「債務保證人」！銀行的責任只在於建商檢附各期工程發票時，依約撥款給營造廠。當建商蓋到一半倒閉，信託專戶內的錢早已經合法撥付給包商，銀行沒有自掏腰包賠償消費者的義務，買方只能就帳戶剩餘零頭與未完工工地殘值進行清算分配。'
              }
            },
            {
              '@type': 'Question',
              'name': '買了預售屋，如何自己線上查詢信託專戶是否有收到我的工程款？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '查核 4 步驟：1. 拿出買賣契約書查閱受託銀行名稱與建案信託名稱；2. 進入該承貸銀行官網「預售屋信託查詢專區」；3. 輸入建案代碼、身分證字號與虛擬帳號；4. 每次匯款後 7~10 個工作天內上網對帳，確認款項確實如期入帳，嚴防建商私設私人戶頭截留資金。'
              }
            }
          ];
        } else if (isEarlyRepayment) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '房貸大額提前還款，選「縮短年限」還是「降低月繳」省更多利息？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '「縮短年限」省下的總利息遠多於「降低月繳」！以 1,000 萬 30 年房貸第 5 年大額還本 100 萬為例：若選擇「縮短年限」，維持原月繳，剩餘年限從 25 年縮短為 21 年 8 個月，總計省下約 58.3 萬元利息；若選擇「降低月繳」，年限維持 25 年，每月少繳 4,350 元，總計省下約 30.5 萬元利息。縮短年限比降低月繳多省下近 28 萬元純利息！'
              }
            },
            {
              '@type': 'Question',
              'name': '提前還房貸會有違約金嗎？綁約期通常多久？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '多數銀行房貸綁約期為撥款後 2 至 3 年。若在綁約期內提前清償全部或部分本金，需按清償金額支付 0.5% ~ 1.5% 不等的違約金。滿 3 年後隨時部分或全額清償皆完全免罰。'
              }
            },
            {
              '@type': 'Question',
              'name': '房貸利率約 2.2%，提前還本好、還是存股 0050 或高股息 ETF 划算？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '純數學報酬來看，0050 等大盤指數型 ETF 長期含息年化報酬率約 7%~9%，高於房貸 2.2% 借款成本，長期投資複利滾存增值潛力較大；但提前還款屬於 100% 確定無風險的「確定省息報酬」，心理壓力也大幅減輕。'
              }
            }
          ];
        } else if (isHauntedHouse) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '什麼是法律上認定的「凶宅」？有哪些法定條件？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依內政部 92 年函釋及實務見解，凶宅需同時符合：1. 發生在賣方產權持有期間；2. 曾發生兇殺或自殺致死等非自然死亡事件（不含老死、猝死或純意外）；3. 發生在建物謄本所載之「專有部分（主建物與附屬建物如私人陽台露台）」。'
              }
            },
            {
              '@type': 'Question',
              'name': '從頂樓跳下摔死在 1 樓中庭花園，算凶宅嗎？哪一戶算？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '司法實務採兩段式判定：1. 起跳點：若由頂樓公共平台跳下，無個別專有戶算凶宅；若由特定住戶自家私人陽台跳下，該戶為求死致死起點，判定為凶宅；2. 墜落處：若摔死在大樓公共中庭（全體共有公設），依法不構成特定戶凶宅；但若掉落在 1 樓住戶產權約定專用之庭院露台，該 1 樓戶依法被判定為凶宅。'
              }
            },
            {
              '@type': 'Question',
              'name': '買到凶宅銀行會核貸嗎？貸款成數會被砍多少？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '各大銀行授信系統內部均建有「凶宅與非自然身故黑名單地址庫」。因擔保品流通處分性極低，公私立行庫普遍採取「直接拒貸」；極少數信合社或民間機構即使承做，成數通常腰斬至 3 成到 5 成，且房貸利率大幅加碼至 3.5%~5% 以上。'
              }
            }
          ];
        } else if (isOldHouseRenovation) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '2026 翻修 30 年老公寓每坪裝潢預算多少合理？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '2026 年受營造工資、廢棄物清運費調漲影響，25~40 年老公寓全室翻新（打除至紅磚層、水電全換、泥作防水重做）每坪合理行情約 9 萬至 13 萬元（不含家具家電）。30 坪老公寓翻新總預算建議抓 270 萬至 380 萬元。'
              }
            },
            {
              '@type': 'Question',
              'name': '老屋翻新最花錢的「四大基礎工程」是哪些？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '四大核心基礎工程佔據老屋翻新預算 50% 以上：1. 拆除與建築廢棄物清運；2. 冷熱水管抽換為不鏽鋼壓接保溫管、全室衛浴粗胚重做彈性水泥防水三道；3. 全室電線抽換為 2.0/5.5mm 安全電線、總開關箱加大至 75A~100A；4. 全室更換高氣密隔音窗與窗框嵌縫防水。'
              }
            },
            {
              '@type': 'Question',
              'name': '如何防範「裝潢蟑螂」捲款詐騙？付款比例怎麼抓？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '防範 5 大鐵則：1. 拒絕「一式統包」模糊報價單，要求詳列材料規格型號；2. 開工訂金嚴禁超過 10%；3. 強制採用消保會定型化契約四階段付款原則（簽約10%、泥作水電完成30%、木作油漆完成30%、總驗收20%、保固保留款10%）；4. 查驗經濟部商工登記；5. 明訂逾期完工違約金。'
              }
            }
          ];
        } else if (isInspection) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買新成屋或預售屋一定要找驗屋公司嗎？自己驗可以嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '自行驗屋僅能看出油漆髒污、門窗刮痕等表層問題；但專業驗屋公司能使用紅外線熱顯像儀、內視鏡、高頻微波水分儀等科技設備，深入檢測牆體暗管漏水、窗框假密閉滲水、地排水泥阻塞、配電盤相位反接等肉眼看不見的致命隱患。若預算許可，交屋前請第三方驗屋公司能省下日後動輒數十萬元的抓漏與裝潢打掉費用。'
              }
            },
            {
              '@type': 'Question',
              'name': '2026 全台驗屋行情費用大約多少？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '電梯大樓兩房（室內15坪內）約 10,000 ~ 13,000 元；標準三房（室內16~28坪）約 13,000 ~ 16,000 元；大坪數四房約 1.6 萬 ~ 2.2 萬元；透天別墅約 2.2 萬 ~ 3.5 萬元。複驗費用每次約 3,000 ~ 5,000 元。'
              }
            },
            {
              '@type': 'Question',
              'name': '驗屋發現重大缺失，建商推託不修怎麼辦？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依內政部預售屋定型化契約規定，買方享有房屋總價 5% 的交屋保留款（例如 1,500 萬房產保留款高達 75 萬元）。建商在未將缺失改善並經雙方複驗合格前，買方有權暫緩簽字撥付該筆保留款與銀行貸款撥款同意書，以此確保建商積極派工修繕。'
              }
            }
          ];
        } else if (isPresaleLayout) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '預售屋「客變」是什麼？可以變更哪些項目？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '客變是在建商蓋到該樓層結構前，買方依個人需求提前申請調整：室內非承重隔間牆拆除位移、水電插座開關及220V專用迴路增設、建材設備退換、天花板穿樑套管預留。能直接省下交屋後打牆、重拉暗管等數十萬元的裝潢重複施工費。'
              }
            },
            {
              '@type': 'Question',
              'name': '什麼是建商客變的「退料不退工」黑幕？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '當買方退掉建商標配的磁磚、馬桶或廚具時，建商在減帳單上往往只扣除建材的大宗採購材料進價，而施工工資、泥作鋪設費用全數扣留不退。因此若非建材極度不合用，建議保留原建材，直接在其上方覆鋪木地板更省錢。'
              }
            },
            {
              '@type': 'Question',
              'name': '找室內設計師客變行情費用是多少？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '2026 年純客變設計出圖服務行情約每坪 1,500 ~ 3,000 元（總價約 3 萬 ~ 6 萬元）；若交屋後由同一家設計公司統包裝潢，多數設計公司提供客變設計費全額折抵工程款的優惠。'
              }
            }
          ];
        } else if (isHouseEquity) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '什麼是房屋增貸？跟二胎房貸有什麼差別？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '房屋增貸是向原承貸銀行申請將已還清本金或增值部分重新貸出，利率最便宜（約 2.185%~2.45%），年限長達 20~30 年；二胎房貸則是原房貸不動由第二家銀行設定第二順位抵押權，利率較高（約 4.5%~8.5%），年限僅 7~10 年。'
              }
            },
            {
              '@type': 'Question',
              'name': '房屋增貸的資金可以拿去買第二間房或當自備款嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '絕對不行！依中央銀行第七波選擇性信用管制與金管會規定，各大行庫嚴格落實貸後資金金流追蹤。若查獲增貸資金在撥款後 6 個月內透過轉帳、提領或親友帳戶流向購屋履保專戶或房市買賣，銀行將立即要求全額收回貸款本金並收取違約金。'
              }
            },
            {
              '@type': 'Question',
              'name': '轉貸增貸需要花多少手續費？划算嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '轉貸到新銀行總成本約 1.5 萬至 2.5 萬元（含塗銷違約金、開辦費、地政設定費與代書費）。通常只要新舊房貸年利差達 0.2% 以上、且剩餘貸款年限在 15 年以上，轉貸省下的利息即可在 1~2 年內回本。'
              }
            }
          ];
        } else if (isRepurchaseTax) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買賣新舊房屋相隔多久以內可以申請重購退稅？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '無論是「先買後賣」或「先賣後買」，舊屋與新屋完成所有權移轉登記（以地政事務所建物登記謄本上的登記日期為準）必須在 2 年以內。若是購買預售屋，因簽約時尚未過戶，是以預售屋完工取得產權移轉登記日起算 2 年。'
              }
            },
            {
              '@type': 'Question',
              'name': '大屋換小屋（新買總價較低）可以退稅嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '「土地增值稅」因新購土地地價低於舊屋土地現值扣除土增稅後餘額，依法完全不予退稅；但「房地合一稅」可以依照「新屋總價 ÷ 舊屋總價」的比例退還部分稅額！例如舊屋賣 2,500 萬繳稅 100 萬、新屋買 1,500 萬，可退還 60 萬元（60%）。'
              }
            },
            {
              '@type': 'Question',
              'name': '重購退稅的 5 年列管期有哪些地雷會被追回稅金？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '重購後 5 年內，新屋不得出租、不得供營業或設立公司商號、不得轉售或移轉給配偶，且本人或配偶之戶籍絕不可全部遷出！稅捐稽徵機關每年會透過勾稽水電瓦斯與戶政資料進行清查，一旦違規將依法全數追回已退稅額。'
              }
            }
          ];
        } else if (isSalaryAffordability) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買 1,500 萬的房子月薪要多少才買得起？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依貸款 8 成（1,200 萬元）試算：若申辦 40 年新青安，每月月繳約 35,500 元，個人或雙薪合計月薪至少需 5.9 萬元才能通過銀行 60% DTI 審核，建議月薪達 10 萬元生活較充裕；若為 30 年一般商業房貸，每月月付約 45,500 元，銀行核貸薪資底線約 7.6 萬元，建議家庭月薪 13 萬元以上。'
              }
            },
            {
              '@type': 'Question',
              'name': '買 2,000 萬的房子需要準備多少自備款現金？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '買 2,000 萬房屋總價，自備款 2 成需 400 萬元；另需準備契稅、代書費、地政規費、仲介服務費（1%~2%）約 50~70 萬元，加上基本裝潢與冷氣家具約 80~120 萬元。因此手頭建議備妥 530 萬至 580 萬元流動資金，切勿將現金全部梭哈。'
              }
            },
            {
              '@type': 'Question',
              'name': '什麼是房貸 333 安全法則？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '333 法則是理財規劃的黃金收支比：將每月淨收入分成三等份，1/3 用於房貸還款、1/3 用於食衣住行等日常開銷、1/3 用於儲蓄投資與退休儲備。如此在遇到央行升息或突發醫療開銷時，家庭現金流仍具備充足彈性。'
              }
            }
          ];
        } else if (isPresaleClosingFees) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '預售屋交屋代書費到底該由誰出？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '所有權移轉登記費（過戶代書費約 1.2~1.8 萬）、抵押權設定代辦費（約 4,500~6,000 元）與實價登錄代辦費（約 2,000~3,000 元）依法約定由買方負擔；但建商原有的建築融資抵押權分戶塗銷費（約 2,000~3,000 元/筆）依法屬於賣方建商義務，嚴禁轉嫁買方！'
              }
            },
            {
              '@type': 'Question',
              'name': '預售屋交屋時建商收的「外管費」合理嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '依內政部定型化契約規定，建築基地範圍內的「內管」費用必須由建商全額吸收；基地範圍外的天然氣、自來水、電力「外管費」，若約定由買方負擔，建商代書必須出具公用事業單位之「正式繳費發票或收據正本」實報實銷，不得開立統包一口價。'
              }
            },
            {
              '@type': 'Question',
              'name': '預售屋交屋「暫收款」收了 20 萬，什麼時候退還？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '建商代收代付的契稅、代書費、登記規費、印花稅結算後，買方在正式交屋驗收當天，有權要求代書提供所有完稅單據正本與對帳明細表，並落實「多退少補」，通常於核銷後 7 至 14 個工作天內將餘額退還買方指定帳戶。'
              }
            }
          ];
        } else if (isNewYouthFormula) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '2026 新青安房貸利率是多少？每個月要繳多少錢？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '2026 年新青安房貸一段式機動利率目前為 1.775%（政府補貼 0.375% 後的地板價）。以貸款 1,000 萬元、40 年本息平均攤還為例，若無寬限期，每月還款約 29,228 元；若使用最長 5 年寬限期，前 5 年每月僅需繳息 14,792 元，第 6 年起恢復還本，月付金跳增至 32,323 元。'
              }
            },
            {
              '@type': 'Question',
              'name': '新青安房貸寬限期 5 年真的適合每個人嗎？會有斷崖風險嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不一定。寬限期是「先甘後苦」的財務槓桿。前 5 年雖然輕鬆，但本金完全沒減少，導致剩餘 35 年每期要分攤的本金更多，月付金漲幅高達 118.5%，全期總利息也會多出數十萬元。建議手頭現金流不充裕、未來 5 年內薪資無明顯成長預期的首購族，寬限期設定 1~2 年即可。'
              }
            },
            {
              '@type': 'Question',
              'name': '房貸超過 1000 萬元上限時，新青安怎麼處理？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '超過 1,000 萬元的差額部分，八大公股行庫會以一般商業房貸（首購地板價約 2.185% 起）合併承作，兩筆貸款可在同一家銀行合併扣款，期數與還款方式亦可同步規劃。'
              }
            }
          ];
        } else if (isDownPaymentGuide) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買房頭期款一定要準備 2 成嗎？只存 2 成自備款真的夠嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '絕對不夠！雖然首購無自用住宅最高可貸 8 成（自備款 2 成），但交屋時必須額外支付契稅、代書費、仲介費（1%~2%）、地政登記規費、印花稅、火險地震險及基本裝潢家具。實務上至少需準備「房屋總價的 25% ~ 28%」現金才算安全，否則交屋時極易面臨違約金風險。'
              }
            },
            {
              '@type': 'Question',
              'name': '買房交屋當天還要交哪些額外的隱藏費用？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '交屋結算時，買方需現場結清代書費（約 1.8~2.5 萬）、契稅代墊款（房屋評定現值的 6%，約 3~8 萬）、地政登記規費與印花稅（約 1.5~3 萬）、火險地震保險費（約 3,000 元），並依交屋日按比例分攤當年度的房屋稅與地價稅。預售屋通常還會額外代收 10~20 萬的水電瓦斯天然氣管線外管工程費與社區公共基金。'
              }
            },
            {
              '@type': 'Question',
              'name': '契稅怎麼算？是買賣總價的 6% 嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不是！契稅的計算基準是地方稅捐稽徵處評定的「房屋現值」，而非買賣成交總價。通常電梯大樓房屋評定現值約為總價的 10%~15%，故契稅金額約為數萬元不等。但新成屋或鋼骨超高大樓現值較高，契稅可能破 10 萬元。'
              }
            }
          ];
        } else if (isNewYouth) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '新青安 3.0 的「一生限貸一次」政策如何認定？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '自 2024 年 6 月 27 日起，每人一生僅可申辦並撥款一次新青安優惠房貸，即使後續售屋結清，亦不可再次使用。申請時，本人、配偶及未成年子女名下均必須無自有住宅。'
              }
            },
            {
              '@type': 'Question',
              'name': '銀行是如何查核新青安是否違規轉租或非自住？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '銀行、財政部與國稅局建立多重勾稽大數據系統：1. 自動勾稽租金補貼申請資料；2. 核對設籍異常；3. 篩選台電與自來水帳單度數，若用水用電極低或無居住事實，將進行實地調查。'
              }
            }
          ];
        } else if (isSeventhWave) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '繼承老家房屋持分，新買自住房產可以享有房貸寬限期嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '可以。依中央銀行第七波選擇性信用管制之最新豁免規定，因繼承取得之房屋及房貸，於新申辦自用購屋貸款時完全不計入名下房屋戶數，仍享有首購自住資格與最長3~5年寬限期。'
              }
            },
            {
              '@type': 'Question',
              'name': '換屋族簽署切結書一年內售屋，若超過一年未賣出有什麼處罰？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '承貸銀行將強制收回成數差額（將成數自8成降為5成，要求即刻償還3成差額現金）、追溯取消寬限期並加計利息差額與懲罰性違約金。'
              }
            }
          ];
        } else if (isPersonalLoan) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '買房自備款不夠，可以先借信用貸款來補頭期款嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '金管會與央行明文禁止以無擔保信用貸款充當購屋自備款。銀行會嚴格審查自備款帳戶前3~6個月金流，且信貸月付金會嚴重壓縮房貸收支比（DTI），甚至導致房貸最高可貸額度暴跌上百萬元。'
              }
            },
            {
              '@type': 'Question',
              'name': '什麼是 DBR 22 倍天花板？會如何影響房貸審核？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '金管會規定個人在全體金融機構之無擔保債務總餘額不得超過月收入22倍。若先借信貸，不僅逼近DBR上限，其7年期高額本利攤還月繳更會直接吃垮房貸核貸成數。'
              }
            }
          ];
        } else if (isRetainage) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '預售屋合約交屋保留款被建商寫成5萬元，在法律上有效嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '無效。依《消費者保護法》第17條規定，定型化契約條款牴觸內政部規定者無效，法律上強制直接適用內政部公告之「房地總價百分之五」作為法定交屋保留款。'
              }
            },
            {
              '@type': 'Question',
              'name': '預售屋驗收發現重大缺失未修繕，買方可以暫緩撥款嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '可以。買方得依民法同時履行抗辯權及物之瑕疵擔保責任，檢附初驗瑕疵報告書面通知承貸銀行暫緩撥付貸款，待建商修繕完畢並經雙方複驗合格後再行撥款。'
              }
            }
          ];
        } else if (isPresaleTransfer) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '《平均地權條例》修法後，哪些對象換約轉售免向政府申請核准？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '配偶、直系血親（父母、祖父母、子女、孫子女）以及二親等內旁系血親（親兄弟姊妹）之買賣契約讓與或轉售，完全免經地方政府核准，備妥身分戶籍證明即可逕向建商辦理名義變更，建商收取手續費最高不得超過契約總價千分之一。'
              }
            },
            {
              '@type': 'Question',
              'name': '買預售屋後若遇到非自願離職失業或重大傷病，可以申請換約轉售嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '可以。依內政部規定，非自願離職失業逾3個月、本人或家屬罹患重大傷病須全日治療6個月以上、或遭遇重大災害意外致失能者，得檢附證明向縣市政府地政局申請審查，經核准後即可合法換約轉售，每人每2年以核准1戶為限。'
              }
            }
          ];
        } else if (isSuperficies) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '地上權住宅可以申請新青安房貸或公教房貸嗎？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '不可以。政府政策性優惠房貸（如新青安房貸）均要求借款人持有擔保品之完整土地所有權與建物所有權，地上權與使用權住宅因無土地所有權，全面排除適用。'
              }
            },
            {
              '@type': 'Question',
              'name': '使用權住宅與地上權住宅有什麼不同？為什麼銀行更難貸款？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '地上權住宅買方擁有地政事務所核發之「建物所有權狀」；使用權住宅買方則連建物權狀都沒有，僅持有建商租賃契約。因無法設定抵押權，使用權住宅只能由配合銀行辦理高利率（約3%~4.5%）、短年限（15~20年）之個人消費性信用融資，月繳壓力反而沉重。'
              }
            }
          ];
        } else if (isHouseTax) {
          articleFaqs = [
            {
              '@type': 'Question',
              'name': '如何享有囤房稅2.0之「全國單一自住 1.0%」超低房屋稅率？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '必須同時符合四項要件：1. 本人、配偶及未成年子女在全國合計僅持有1戶房屋；2. 供自住且無出租營業；3. 本人、配偶或直系親屬必須於該屋辦竣戶籍登記；4. 房屋現值在地方政府公告之一定標準以下（排除高價豪宅）。'
              }
            },
            {
              '@type': 'Question',
              'name': '房屋稅自住設籍申報的死線是哪一天？超過會怎麼樣？',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': '法定認定基準日為每年「3月22日」。若在3月22日以前辦妥戶籍登記，當年5月稅單即適用自住優惠稅率；若超過3月22日才遷入設籍，當年期將全額按非自用住宅重稅（2.0%~4.8%）課徵。'
              }
            }
          ];
        }

        pageSchemas.push(
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            '@id': `${origin}/blog/${article.id}#article`,
            'isPartOf': {
              '@type': 'WebPage',
              '@id': `${origin}/blog/${article.id}`
            },
            'headline': article.title,
            'description': article.excerpt,
            'image': `${origin}/og-image.jpg`,
            'datePublished': `${article.date}T08:00:00+08:00`,
            'dateModified': '2026-09-28T12:00:00+08:00',
            'author': {
              '@type': 'Person',
              'name': '陳冠宇 地政士',
              'jobTitle': '國家特考合格地政士 / 智庫資深不動產法規顧問',
              'worksFor': {
                '@type': 'Organization',
                'name': '台灣房貸指南與試算智庫'
              }
            },
            'publisher': {
              '@id': `${origin}/#organization`
            },
            'mainEntityOfPage': `${origin}/blog/${article.id}`,
            'isAccessibleForFree': true,
            'citation': [
              'https://www.mof.gov.tw/',
              'https://www.cbc.gov.tw/',
              'https://www.fsc.gov.tw/',
              'https://www.land.moi.gov.tw/'
            ]
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            'mainEntity': articleFaqs
          },
          createBreadcrumbs([
            { name: '首頁', url: `${origin}/` },
            { name: '房貸知識庫', url: `${origin}/blog` },
            { name: article.title, url: `${origin}/blog/${article.id}` }
          ])
        );
      }
    } else if (path === '/blog') {
      title = `房貸知識庫與買房政策專題庫｜${articles.length}篇地政士與估價師專業審定文章`;
      description = '深入淺出的房貸知識、央行選擇性信用管制、新青安一生一次防坑指南、聯徵分數提升法與重購退稅全攻略。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          'name': '台灣房貸指南與試算智庫專題知識庫',
          'url': `${origin}/blog`,
          'description': '彙整最新台灣房地產趨勢、央行信用管制、新青安3.0規範、個人信用聯徵分數提升指南，由金融與估價師專業審核把關。',
          'blogPost': articles.slice(0, 30).map(a => ({
            '@type': 'BlogPosting',
            'headline': a.title,
            'url': `${origin}/blog/${a.id}`,
            'datePublished': a.date
          }))
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '房貸知識庫', url: `${origin}/blog` }
        ])
      );
    } else if (path === '/about') {
      title = '關於智庫與專業編審團隊資歷｜台灣房貸指南與試算智庫';
      description = '認識台灣房貸指南與試算智庫的國家特考合格地政士、估價師與 CFP® 理財規劃顧問團隊，秉持客觀透明與專業查核。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          'name': '關於台灣房貸指南與試算智庫編審團隊',
          'url': `${origin}/about`,
          'description': '智庫創立宗旨、國家特考合格地政士與估價師資歷說明，遵循金融消費者保護精神。'
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '關於智庫', url: `${origin}/about` }
        ])
      );
    } else if (path === '/editorial-policy') {
      title = '編審方針、事實查核與廣告政策｜台灣房貸指南與試算智庫';
      description = '說明本智庫 YMYL 財務法規審核標準、國家證照專家事實查核流程與 Google 網站發布商廣告品質自律政策。';
      pageSchemas.push(
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '編審方針', url: `${origin}/editorial-policy` }
        ])
      );
    } else if (path === '/contact') {
      title = '讀者反饋與政策勘誤聯絡處｜台灣房貸指南與試算智庫';
      description = '如果您發現任何法規異動、銀行授信政策更動或有功能建議，歡迎隨時向智庫編審團提出。';
      pageSchemas.push(
        {
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          'name': '聯絡台灣房貸指南與試算智庫',
          'url': `${origin}/contact`
        },
        createBreadcrumbs([
          { name: '首頁', url: `${origin}/` },
          { name: '讀者反饋', url: `${origin}/contact` }
        ])
      );
    }

    // 2. Inject Schemas into document.head
    pageSchemas.forEach((schema, idx) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-geo-schema', 'true');
      script.id = `geo-jsonld-schema-${idx}`;
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });

    // 3. Update DOM Title
    document.title = title;

    // 4. Update Meta Description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', description);

    // 5. Update Canonical Tag
    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', canonicalUrl);

    // 6. Update OpenGraph Tags
    const setMetaProperty = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', property);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaProperty('og:title', title);
    setMetaProperty('og:description', description);
    setMetaProperty('og:url', canonicalUrl);
    setMetaProperty('og:site_name', '台灣房貸指南與試算智庫');
    setMetaProperty('og:type', path.startsWith('/blog/') ? 'article' : 'website');

    // 7. Update Twitter Tags
    const setMetaName = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaName('twitter:title', title);
    setMetaName('twitter:description', description);
    setMetaName('twitter:url', canonicalUrl);

  }, [location.pathname, id]);

  return null;
}
