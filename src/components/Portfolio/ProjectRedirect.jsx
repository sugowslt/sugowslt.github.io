import React from "react";
import { projects } from "./content";

function destination(pathname) {
  const project = projects.find(({ id }) => pathname === "/demos/" + id + "/");
  return "/#" + (project ? project.id : "works");
}

// Keep existing bookmarks usable on GitHub Pages without shipping the old demos.
export function Head({ location }) {
  return (
    <>
      <title>Selected Works | 신재현</title>
      <meta name="robots" content="noindex" />
      <meta httpEquiv="refresh" content={"0;url=" + destination(location.pathname)} />
    </>
  );
}

export default function ProjectRedirect({ location }) {
  return <a href={destination(location.pathname)}>프로젝트 보기</a>;
}
