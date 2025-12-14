import { Turn, Statistics } from '../types';
import { PARENT_COMM_STYLES } from '../constants';

const safeDivide = (numerator: number, denominator: number) => {
    return denominator === 0 ? 0 : numerator / denominator;
};

export const calculateStatistics = (turns: Turn[]): Statistics | null => {
    const totalTurns = turns.length;
    if (totalTurns === 0) return null;
    
    const classifiedTurns = turns.filter(t => t.classification);
    const totalClassifiedTurns = classifiedTurns.length;

    const isVT = (turn: Turn) => turn.classification?.communicationMode === 'VERBAL (VT)';
    const isGT = (turn: Turn) => turn.classification?.communicationMode === 'GESTURAL (GT)';

    const vtCount = classifiedTurns.filter(isVT).length;
    const gtCount = classifiedTurns.filter(isGT).length;
    const vtOrGtCount = vtCount + gtCount;

    // Communicative Mode
    const commModePercent = safeDivide(vtCount, totalClassifiedTurns) * 100;
    let communicativeMode = '';
    if (commModePercent > 75) communicativeMode = 'Predominantly Verbal';
    else if (commModePercent >= 60) communicativeMode = 'Mixed to Predominantly Verbal';
    else if (commModePercent >= 40) communicativeMode = 'Mixed';
    else if (commModePercent >= 30) communicativeMode = 'Mixed Predominantly Gestural';
    else communicativeMode = 'Predominantly Gestural';
    if(vtOrGtCount === 0) communicativeMode = 'N/A';

    // Vocalization Type
    const vocalizations = classifiedTurns.map(t => t.classification?.vocalizationType).filter(Boolean) as string[];
    const vocalizationCounts = vocalizations.reduce((acc, val) => {
        acc[val] = (acc[val] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    const predominantVocalization = vocalizations.length > 0 ? Object.keys(vocalizationCounts).reduce((a, b) => vocalizationCounts[a] > vocalizationCounts[b] ? a : b) : 'N/A';

    // [TT-CONS] Consistency of Turn-Taking
    const notMissedTurnsCount = classifiedTurns.filter(t => !t.missedTurn).length;
    const ttCons = safeDivide(notMissedTurnsCount, totalClassifiedTurns);

    // [TT-AD] Adequacy of Turn-Taking
    const adequateTurns = classifiedTurns.filter(t => !t.classification?.isInadequate).length;
    const ttAd = safeDivide(adequateTurns, totalClassifiedTurns);

    // [AUT] Auditory Autonomy
    const allAuditoryOnlyTurns = classifiedTurns.filter(t => t.classification?.usesOnlyAuditoryChannel);
    const totalAuditoryOnlyTurns = allAuditoryOnlyTurns.length;
    const notMissedAuditoryOnlyTurns = allAuditoryOnlyTurns.filter(t => !t.missedTurn).length;
    const aut = safeDivide(notMissedAuditoryOnlyTurns, totalAuditoryOnlyTurns);

    // [IN] Initiative
    const newInfoTurns = classifiedTurns.filter(t => !t.missedTurn && t.classification?.childProvidesNewInfo).length;
    const in_ = safeDivide(newInfoTurns, notMissedTurnsCount);

    // [EC-PRES] Presence of Eye Contact
    const eyeContactYesTurns = classifiedTurns.filter(t => t.eyeContact === 'yes').length;
    const ecPres = safeDivide(eyeContactYesTurns, totalClassifiedTurns);

    // [EC-AD] Adequacy of Eye Contact
    const adequateEyeContactTurns = classifiedTurns.filter(t => t.classification?.isEyeContactAdequate).length;
    const ecAd = safeDivide(adequateEyeContactTurns, totalClassifiedTurns);

    // [EC-DEP] Dependency on Eye Contact
    const semanticYesCount = classifiedTurns.filter(t => t.classification?.childUnderstandsSemantic === 'SI').length;
    const semanticNoCount = classifiedTurns.filter(t => t.classification?.childUnderstandsSemantic === 'NO').length;
    const ecDep = safeDivide(semanticNoCount, semanticYesCount + semanticNoCount);
    
    // [JA] Joint Attention
    const totalFocusEvents = turns.filter(t => t.focusAttentivoNuovo).length;
    const commonFocusEvents = turns.filter(t => t.focusComune).length;
    const ja = safeDivide(commonFocusEvents, totalFocusEvents);
    
    // Parental Communication Style
    const styleCounts = { TUTORIAL: 0, DIDACTIC: 0, DIRECTIVE: 0, CONVERSATIONAL: 0, ASYNCHRONOUS: 0 };
    const styleMap: Record<string, keyof typeof styleCounts> = { 'T': 'TUTORIAL', 'D': 'DIDACTIC', 'DC': 'DIRECTIVE', 'C': 'CONVERSATIONAL', 'A': 'ASYNCHRONOUS' };
    let totalStyleOccurrences = 0;

    classifiedTurns.forEach(turn => {
        if (!turn.classification || !turn.classification.parentCommunication) return;
        const strategies = turn.classification.parentCommunication;
        Object.keys(strategies).forEach(strategyId => {
            if (strategies[strategyId]) {
                const styleCodes = PARENT_COMM_STYLES[strategyId];
                if (styleCodes) {
                    styleCodes.forEach(code => {
                        const styleKey = styleMap[code];
                        if (styleKey) {
                            styleCounts[styleKey]++;
                            totalStyleOccurrences++;
                        }
                    });
                }
            }
        });
    });

    const stylePercentages = {
        TUTORIAL: safeDivide(styleCounts.TUTORIAL, totalStyleOccurrences) * 100,
        DIDACTIC: safeDivide(styleCounts.DIDACTIC, totalStyleOccurrences) * 100,
        DIRECTIVE: safeDivide(styleCounts.DIRECTIVE, totalStyleOccurrences) * 100,
        CONVERSATIONAL: safeDivide(styleCounts.CONVERSATIONAL, totalStyleOccurrences) * 100,
        ASYNCHRONOUS: safeDivide(styleCounts.ASYNCHRONOUS, totalStyleOccurrences) * 100,
    };

    let predominantStyle = 'No Specific Style';
    const sortedStyles = Object.entries(stylePercentages).sort(([,a],[,b]) => b-a);
    if (totalStyleOccurrences > 0) {
        if(sortedStyles[0][1] >= 40) {
            predominantStyle = sortedStyles[0][0];
        } else if (sortedStyles[0][1] >= 25 && sortedStyles.length > 1 && sortedStyles[1][1] > 0) {
            predominantStyle = `${sortedStyles[0][0]} & ${sortedStyles[1][0]}`;
        } else if (sortedStyles[0][1] >= 25) {
             predominantStyle = sortedStyles[0][0];
        }
    }

    // [CEI] Communication Efficacy Index
    let cei = 0;
    if (totalClassifiedTurns > 0) {
        const TT_CONS_p = ttCons * 100;
        const TT_AD_p = ttAd * 100;
        const AUT_p = aut * 100;
        const IN_p = in_ * 100;
        const EC_DEP_p = ecDep * 100;
		const JA_p = ja * 100;

        const A = 100-(100-TT_CONS_p); 
		const B = ((A - (A *(100 - TT_AD_p)/100))+ (A - (A *(100 - AUT_p)/100)))/2;
		const C = B - ((A * IN_p/100) / 2);
		const D = C - (C * (TT_CONS_p * EC_DEP_p/100)/100);
		cei = D * JA_p / 100;
    }

    return {
        communicativeMode,
        commModePercent,
        predominantVocalization,
        ttCons,
        ttAd,
        aut,
        in: in_,
        ecPres,
        ecAd,
        ecDep,
        ja,
        cei,
        parentalStyle: {
            percentages: stylePercentages,
            predominantStyle: predominantStyle,
        },
    };
};
