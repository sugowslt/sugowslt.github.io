import React from "react";

// A single marker follows the selection, even when a group wraps to two rows.
export default function SelectionRail({
  as: Tag = "div", selected, variant = "options", children, ...props
}) {
  const count = React.Children.count(children);
  return (
    <Tag
      {...props}
      data-rail={variant}
      data-count={count}
      style={{
        "--count": count,
        "--pick": selected,
        "--pair-column": selected % 2,
        "--pair-row": Math.floor(selected / 2),
      }}
    >
      {children}
    </Tag>
  );
}
