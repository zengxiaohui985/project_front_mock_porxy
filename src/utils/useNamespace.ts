import { Ref, computed, inject, ref, unref } from 'vue'

export const defaultNameSpace = ''
const elementSeparator = '__'
const modifierSeparator = '--'
const statePrefix = 'is-'

const _bem = (
  namespace: string,
  block: string,
  blockSuffix: string,
  element: string,
  modifier: string
) => {
  let cls = ''
  if (namespace) {
    cls = `${namespace}-${block}`
  } else {
    cls = block
  }

  if (blockSuffix) {
    cls += `-${blockSuffix}`
  }

  if (element) {
    cls += `${elementSeparator}${element}`
  }

  if (modifier) {
    cls += `${modifierSeparator}${modifier}`
  }

  return cls
}

export const namespaceContextKey = Symbol('namespaceContextKey')

export const useGetDerivedNamespace = (namespaceOverrides?: Ref<string | undefined>) => {
  const derivedNamespace = namespaceOverrides || inject(namespaceContextKey, ref(defaultNameSpace))
  const namespace = computed(() => {
    return unref(derivedNamespace) || defaultNameSpace
  })
  return namespace
}

export const useNamespace = (block: string, namespaceOverrides?: Ref<string | undefined>) => {
  const namespace = useGetDerivedNamespace(namespaceOverrides)

  const b = (blockSuffix?: string) => {
    return _bem(namespace.value, block, blockSuffix || '', '', '')
  }

  const e = (element?: string) => {
    return element ? _bem(namespace.value, block, '', element, '') : ''
  }

  const m = (modifier?: string) => {
    return modifier ? _bem(namespace.value, block, '', '', modifier) : ''
  }

  const be = (blockSuffix?: string, element?: string) => {
    return blockSuffix && element ? _bem(namespace.value, block, blockSuffix, element, '') : ''
  }

  const em = (element?: string, modifier?: string) => {
    return element && modifier ? _bem(namespace.value, block, '', element, modifier) : ''
  }

  const bm = (blockSuffix?: string, modifier?: string) => {
    return blockSuffix && modifier ? _bem(namespace.value, block, blockSuffix, '', modifier) : ''
  }

  const bem = (blockSuffix?: string, element?: string, modifier?: string) => {
    return blockSuffix && element && modifier ? _bem(namespace.value, block, blockSuffix, element, modifier) : ''
  }

  const is: {
    (name: string, state: boolean | undefined): string
    (name: string): string
  } = (name: string, ...args: [boolean | undefined] | []) => {
    const state = args.length >= 1 ? args[0]! : true
    return name && state ? `${statePrefix}${name}` : ''
  }

  return {
    namespace,
    b,
    e,
    m,
    be,
    em,
    bm,
    bem,
    is
  }
}

export type UseNamespaceReturn = ReturnType<typeof useNamespace>