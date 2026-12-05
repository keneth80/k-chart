module.exports = {
    ...require('../../lib/core/create-kchart'),
    ...require('../../lib/series/svg-line'),
    ...require('../../lib/series/canvas-line'),
    ...require('../../lib/series/webgl-line'),
    createTooltipNoteOption: require('../../lib/options/tooltip-note').createTooltipNoteOption,
    ...require('../../lib/series/support/canvas')
};
