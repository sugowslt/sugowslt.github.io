const { renderToString } = require("react-dom/server")

// Render the static portfolio in one pass to avoid NUL padding in streamed UTF-8.
exports.replaceRenderer = ({ bodyComponent, pathname, replaceBodyHTMLString }) => {
  if (pathname === "/") replaceBodyHTMLString(renderToString(bodyComponent))
}

exports.onRenderBody = ({ setHtmlAttributes }) => {
  setHtmlAttributes({ lang: "ko" })
}
