import { Turn, Statistics } from '../types';
import { PARENT_COMM_STRATEGIES, PARENT_COMM_STYLES } from '../constants';

const formatTimeForTxt = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
};

const formatTurnForTxt = (turn: Turn, index: number) => {
    let content = `--- TURNO ${index + 1} @ ${formatTimeForTxt(turn.timestamp)} ---\n\n`;

    const parentSpeech = [turn.parentSpeech1, turn.parentSpeech2].filter(Boolean).join(' -> ');
    const childSpeech = [turn.childSpeech1, turn.childSpeech2].filter(Boolean).join(' -> ');
    const parentAction = [turn.parentAction1, turn.parentAction2].filter(Boolean).join(' -> ');
    const childAction = [turn.childAction1, turn.childAction2].filter(Boolean).join(' -> ');

    content += `[DESCRIZIONE]\n`;
    content += `Parent Action: ${parentAction || 'N/A'}\n`;
    content += `Parent Speech: ${parentSpeech || 'N/A'}\n`;
    content += `Child Speech: ${childSpeech || 'N/A'}\n`;
    content += `Child Action: ${childAction || 'N/A'}\n\n`;

    content += `[ANNOTAZIONI]\n`;
    content += `New Attentional Focus: ${turn.focusAttentivoNuovo ? 'Yes' : 'No'}\n`;
    if (turn.focusAttentivoNuovo) {
        content += `  - Shared Focus: ${turn.focusComune ? 'Yes' : 'No'}\n`;
        content += `  - Non-Shared Focus: ${turn.focusNonComune ? 'Yes' : 'No'}\n`;
    }
    content += `Eye Contact: ${turn.eyeContact === 'no' ? 'No' : 'Yes'} (${turn.eyeContactAdequacy})\n`;
    content += `Parent Intrusion: ${turn.parentIntrusion ? 'Yes' : 'No'}\n`;
    content += `Overlapping: ${turn.overlapping ? 'Yes' : 'No'}\n`;
    content += `Inadequate Turn: ${turn.turnInadequate ? 'Yes' : 'No'}\n`;
    content += `Missed Turn: ${turn.missedTurn ? 'Yes' : 'No'}\n`;
    content += `Child Provides New Info: ${turn.newInformation ? 'Yes' : 'No'}\n`;
    content += `Auditory Only Input: ${turn.auditoryOnly ? 'Yes' : 'No'}\n`;

    let referentText = 'N/A';
    if (turn.referentState === 'taken') referentText = 'Taken';
    if (turn.referentState === 'not_taken') referentText = 'Not Taken';
    content += `Referent Status: ${referentText}\n\n`;


    if (turn.classification) {
        const c = turn.classification;
        content += `[CLASSIFICAZIONE]\n`;
        content += `1. Communication Mode: ${c.communicationMode || 'N/A'}\n`;
        content += `2. Vocalization Type: ${c.vocalizationType || 'N/A'}\n`;
        content += `3. Shared Attention: ${c.sharedAttention || 'N/A'}\n`;
        content += `4. Is the turn inadequate?: ${c.isInadequate ? 'Yes' : 'No'}\n`;
        content += `5. Is the child providing new information?: ${c.childProvidesNewInfo ? 'Yes' : 'No'}\n`;
        content += `6. Il bambino comprende il referente semantico?: ${c.childUnderstandsSemantic || 'N/A'}\n`;
        content += `7. Uses only auditory channel?: ${c.usesOnlyAuditoryChannel ? 'Yes' : 'No'}\n`;
        content += `8. Is eye contact adequate?: ${c.isEyeContactAdequate ? 'Yes' : 'No'}\n\n`;
        
        const strategies = PARENT_COMM_STRATEGIES
            .filter(s => c.parentCommunication && c.parentCommunication[s.id])
            .map(s => s.label);
        
        content += `9. Parent Communication:\n`;
        if (strategies.length > 0) {
            strategies.forEach(s => {
                content += `   - ${s}\n`;
            });
        } else {
            content += `   - None\n`;
        }
    } else {
        content += `[CLASSIFICAZIONE NON COMPLETATA]\n`;
    }

    content += `\n--------------------------------------------\n\n`;
    return content;
};

export const exportToTxt = (turns: Turn[], filename: string) => {
    const fileContent = turns.map(formatTurnForTxt).join('');
    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement("a");
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

export const exportStatsToTxt = (stats: Statistics | null, filename: string, childName: string) => {
    if (!stats) {
        alert("Cannot export summary. Statistics have not been calculated yet.");
        return;
    }

    let content = `VIDEO ANALYSIS SUMMARY\n\n`;
    content += `Child's name: ${childName || '________________________________'}\n\n`;

    const formatStatLine = (label: string, value: number) => {
        const percent = (value * 100).toFixed(2).replace('.', ',');
        return `    ${label.padEnd(15, ' ')} ${percent.padStart(10, '_')} %\n`;
    };
    
    const formatValueLine = (label: string, value: string) => {
        return `${label.padEnd(20, ' ')} ${value}\n`;
    }
    
    const blankLine = "__________________________________________________________________\n";

    content += formatValueLine('Communicative mode:', `${stats.communicativeMode} (${stats.commModePercent.toFixed(2).replace('.', ',')} %)`);
    content += formatValueLine('Vocalization type:', stats.predominantVocalization);
    content += '\n';

    content += `Turn-taking:\n`;
    content += formatStatLine('consistency:', stats.ttCons);
    content += formatStatLine('adequacy:', stats.ttAd);
    content += '\n';

    content += `Auditory awareness:\n`;
    content += formatStatLine('autonomy:', stats.aut);
    content += formatStatLine('initiative:', stats.in);
    content += '\n';

    content += `Eye contact:\n`;
    content += formatStatLine('presence:', stats.ecPres);
    content += formatStatLine('adequacy:', stats.ecAd);
    content += formatStatLine('dependence:', stats.ecDep);
    content += '\n';

    content += `${'Joint attention:'.padEnd(15, ' ')} ${(stats.ja * 100).toFixed(2).replace('.',',').padStart(10, '_')} %\n\n`;

    content += `Parental communicative style: ${stats.parentalStyle.predominantStyle}\n`;
    content += `   Tutorial:       ${stats.parentalStyle.percentages.TUTORIAL.toFixed(2).replace('.', ',')} %\n`;
    content += `   Didactic:       ${stats.parentalStyle.percentages.DIDACTIC.toFixed(2).replace('.', ',')} %\n`;
    content += `   Directive:      ${stats.parentalStyle.percentages.DIRECTIVE.toFixed(2).replace('.', ',')} %\n`;
    content += `   Conversational: ${stats.parentalStyle.percentages.CONVERSATIONAL.toFixed(2).replace('.', ',')} %\n`;
    content += `   Asynchronous:   ${stats.parentalStyle.percentages.ASYNCHRONOUS.toFixed(2).replace('.', ',')} %\n\n`;

    content += `Degree of input complexity:\n`;
    content += blankLine + "\n";
    
    content += `Ability to interest and entertain the child:\n`;
    content += blankLine;
    content += blankLine;
    content += blankLine + "\n";

    content += `Attitude towards the child:\n`;
    content += blankLine;
    content += blankLine;
    content += blankLine + "\n";
    
    content += `Voice quality during interaction:\n`;
    content += blankLine;
    content += blankLine;
    content += blankLine;


    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement("a");
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

export const exportStatsToCsv = (stats: Statistics | null, filename: string, childName: string) => {
    if (!stats) {
        alert("Cannot export summary. Statistics have not been calculated yet.");
        return;
    }

    const headers = [
        "nome", "modalità", "consistenza", "adeguatezza", "autonomia",
        "iniziativa", "presenza", "adeguatezza", "dipendenza",
        "attenzione condivisa", "efficacia", "TUTORIALE", "DIDATTICO",
        "DIRETTIVO", "CONVERSAZIONALE", "ASINCRONICO"
    ];

    const formatValue = (value: any) => {
        if (typeof value === 'number') {
            return value.toFixed(2).replace('.', ',');
        }
        return value;
    };
    
    const dataRow = [
        childName || "",
        stats.communicativeMode,
        stats.ttCons * 100,
        stats.ttAd * 100,
        stats.aut * 100,
        stats.in * 100,
        stats.ecPres * 100,
        stats.ecAd * 100,
        stats.ecDep * 100,
        stats.ja * 100,
        stats.cei,
        stats.parentalStyle.percentages.TUTORIAL,
        stats.parentalStyle.percentages.DIDACTIC,
        stats.parentalStyle.percentages.DIRECTIVE,
        stats.parentalStyle.percentages.CONVERSATIONAL,
        stats.parentalStyle.percentages.ASYNCHRONOUS
    ].map(formatValue);

    const separator = ';';
    const escapeCell = (cell: any) => {
        const strCell = String(cell);
        if (strCell.includes(separator) || strCell.includes('"') || strCell.includes('\n')) {
            return `"${strCell.replace(/"/g, '""')}"`;
        }
        return strCell;
    };
    
    let csvContent = headers.map(escapeCell).join(separator) + "\r\n";
    csvContent += dataRow.map(escapeCell).join(separator) + "\r\n";
    
    const BOM = "\uFEFF"; // BOM for UTF-8
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
};

export const exportStylesTableToCsv = (turns: Turn[], filename: string) => {
    // Calculate counts for each strategy
    const strategyCounts: Record<string, number> = {};
    PARENT_COMM_STRATEGIES.forEach(s => strategyCounts[s.id] = 0);

    turns.forEach(turn => {
        if (turn.classification?.parentCommunication) {
            Object.entries(turn.classification.parentCommunication).forEach(([key, value]) => {
                if (value && strategyCounts[key] !== undefined) {
                    strategyCounts[key]++;
                }
            });
        }
    });

    const headers = ["Atti comunicativi", "TUTORIALE", "DIDATTICO", "DIRETTIVO", "CONVERSAZIONALE", "ASINCRONICO"];
    const stylesOrder = ['T', 'D', 'DC', 'C', 'A'];

    let csvContent = headers.join(";") + "\r\n";

    PARENT_COMM_STRATEGIES.forEach(strategy => {
        // First column: Strategy Name
        const row = [strategy.label];
        const count = strategyCounts[strategy.id] || 0;
        const validStyles = PARENT_COMM_STYLES[strategy.id] || [];

        // For each style column
        stylesOrder.forEach(styleCode => {
            if (validStyles.includes(styleCode)) {
                // If this strategy belongs to this style, output the score (count)
                // "DO NOT PAD WITH ZEROS" implied on simple integers is just the integer itself
                row.push(count.toString());
            } else {
                // If invalid combination (white cells in the provided table), leave blank
                row.push("");
            }
        });
        csvContent += row.join(";") + "\r\n";
    });

    const BOM = "\uFEFF"; // BOM for UTF-8
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
};

export const exportRawDataToCsv = (turns: Turn[], filename: string) => {
    if (turns.length === 0) {
        alert("No data to export.");
        return;
    }

    const allParentCommIds = PARENT_COMM_STRATEGIES.map(s => `parent_comm_${s.id}`);

    const headers = [
        "turn_index", "timestamp",
        "parent_action_1", "parent_action_2", "parent_speech_1", "parent_speech_2",
        "child_action_1", "child_action_2", "child_speech_1", "child_speech_2",
        "focus_attentional_new", "focus_shared", "focus_not_shared",
        "eye_contact", "eye_contact_adequacy",
        "parent_intrusion", "overlapping", "turn_inadequate", "missed_turn",
        "new_information", "auditory_only", "referent_state",
        "is_classified",
        "classification_comm_mode", "classification_vocalization_type",
        "classification_is_inadequate", "classification_child_provides_new_info",
        "classification_uses_only_auditory", "classification_is_eye_contact_adequate",
        "classification_shared_attention", "classification_child_understands_semantic",
        ...allParentCommIds
    ];

    const formatBool = (val: boolean | undefined) => val ? '1' : '0';

    const dataRows = turns.map((turn, index) => {
        const c = turn.classification;
        const pc = c?.parentCommunication || {};
        
        const row = [
            index + 1,
            turn.timestamp.toFixed(2).replace('.',','),
            turn.parentAction1, turn.parentAction2, turn.parentSpeech1, turn.parentSpeech2,
            turn.childAction1, turn.childAction2, turn.childSpeech1, turn.childSpeech2,
            formatBool(turn.focusAttentivoNuovo), formatBool(turn.focusComune), formatBool(turn.focusNonComune),
            turn.eyeContact, turn.eyeContactAdequacy,
            formatBool(turn.parentIntrusion), formatBool(turn.overlapping), formatBool(turn.turnInadequate), formatBool(turn.missedTurn),
            formatBool(turn.newInformation), formatBool(turn.auditoryOnly), turn.referentState,
            c ? '1' : '0',
            c?.communicationMode || '', c?.vocalizationType || '',
            formatBool(c?.isInadequate), formatBool(c?.childProvidesNewInfo),
            formatBool(c?.usesOnlyAuditoryChannel), formatBool(c?.isEyeContactAdequate),
            c?.sharedAttention || '', c?.childUnderstandsSemantic || '',
            ...PARENT_COMM_STRATEGIES.map(s => formatBool(pc[s.id]))
        ];
        return row;
    });

    const separator = ';';
    const escapeCell = (cell: any) => {
        const strCell = String(cell ?? ''); // handle null/undefined
        if (strCell.includes(separator) || strCell.includes('"') || strCell.includes('\n')) {
            return `"${strCell.replace(/"/g, '""')}"`;
        }
        return strCell;
    };

    let csvContent = headers.map(escapeCell).join(separator) + "\r\n";
    dataRows.forEach(row => {
        csvContent += row.map(escapeCell).join(separator) + "\r\n";
    });
    
    const BOM = "\uFEFF"; // BOM for UTF-8
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
};
