'use client';

import { Component, type ReactNode } from 'react';

/* if something inside breaks, the rest of the page keeps working */
export default class Safe extends Component<{ children: ReactNode; onFail?: () => void; instead?: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.bad ? this.props.instead ?? null : this.props.children; }
}
