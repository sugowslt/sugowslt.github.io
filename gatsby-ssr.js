/**
 * Implement Gatsby's SSR (Server Side Rendering) APIs in this file.
 *
 * See: https://www.gatsbyjs.com/docs/ssr-apis/
 */

const { renderToString } = require("react-dom/server")

// React 18's streaming renderer can pad incomplete UTF-8 buffers with NULs.
// These static routes have no deferred data; render their markup in one pass.
const staticPortfolioRoutes = new Set([
  "/",
  "/demos/roundpost/",
  "/demos/settlespan/",
  "/demos/oddmark/",
])

const normalizeRoute = pathname => pathname.endsWith("/") ? pathname : pathname + "/"

exports.replaceRenderer = ({ bodyComponent, pathname, replaceBodyHTMLString }) => {
  if (staticPortfolioRoutes.has(normalizeRoute(pathname))) {
    replaceBodyHTMLString(renderToString(bodyComponent))
  }
}

// Helmet's static state can be drained by a different Gatsby render. Give these
// pages their own route-derived head while leaving browser Helmet handling intact.
const { createElement } = require("react")
const { siteUrl } = require("./blog-config")
const { relay, backend, fraud } = require("./src/components/Demos/projects")
const { productStories } = require("./src/components/Demos/ProductOverview")

const demoRoutes = new Map([relay, backend, fraud].map(project => [project.route, project]))
const suitPreload = "/fonts/SUIT-Variable.woff2"
const helmetMarker = { "data-react-helmet": "true" }

exports.onRenderBody = ({ pathname, setHtmlAttributes }) => {
  if (demoRoutes.has(normalizeRoute(pathname))) setHtmlAttributes({ lang: "ko" })
}

const headKey = (element) => {
  const { type, props = {} } = element
  if (type === "title") return "title"
  if (type === "meta") return "meta:" + (props.property || props.name)
  if (type === "link" && props.rel === "canonical") return "canonical"
  if (type === "link" && props.rel === "preload" && props.href === suitPreload) return "suit-preload"
  return null
}

exports.onPreRenderHTML = ({ pathname, getHeadComponents, replaceHeadComponents }) => {
  const project = demoRoutes.get(normalizeRoute(pathname))
  if (!project) return

  const title = project.name + " | 포트폴리오"
  const description = productStories[project.anchor].lead
  const url = new URL(project.route, siteUrl).href
  const image = new URL("/resume-og-light-v2.png", siteUrl).href
  const imageAlt = "신재현 · Backend Developer"
  const og = {
    "og:type": "website",
    "og:locale": "ko_KR",
    "og:site_name": "신재현 이력서",
    "og:url": url,
    "og:title": title,
    "og:description": description,
    "og:image": image,
    "og:image:secure_url": image,
    "og:image:type": "image/png",
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": imageAlt,
  }
  const named = {
    description,
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": image,
    "twitter:image:alt": imageAlt,
  }

  const head = [
    createElement("title", { key: "title", ...helmetMarker }, title),
    createElement("link", { key: "canonical", ...helmetMarker, rel: "canonical", href: url }),
    ...Object.entries(og).map(([property, content]) =>
      createElement("meta", { key: property, ...helmetMarker, property, content })),
    ...Object.entries(named).map(([name, content]) =>
      createElement("meta", { key: name, ...helmetMarker, name, content })),
    createElement("link", {
      key: "suit-preload",
      ...helmetMarker,
      rel: "preload",
      href: suitPreload,
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    }),
  ]
  const keys = new Set(head.map(headKey))
  replaceHeadComponents([
    ...getHeadComponents().filter(component => !keys.has(headKey(component))),
    ...head,
  ])
}
