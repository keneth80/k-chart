module.exports = {
    ...require('../../lib/core/create-kchart'),
    ...require('../../lib/series/svg-line'),
    createTooltipNoteOption: require('../../lib/options/tooltip-note').createTooltipNoteOption,
    ...require('../../lib/series/support/canvas')
};
