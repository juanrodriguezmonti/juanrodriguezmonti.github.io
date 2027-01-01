import { Fragment, type ComponentType } from 'react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import rehypePrettyCode from 'rehype-pretty-code'
import CSVSDiagrams from '@/components/csvs-diagrams'
import {
  CryptoScene,
  CryptoKeySpace,
  CryptoNonce,
  CryptoPairs,
  CryptoCurve,
  CryptoMitm,
  CryptoChain,
  CryptoTls,
  CryptoEnvelope,
  CryptoPasskey,
  CryptoThreshold,
  CryptoHarvest,
  CryptoJourney,
} from '@/components/crypto-animations'
import {
  CryptoMap,
  CryptoHash,
  CryptoKeyPair,
  CryptoHalfKeys,
  CryptoSignature,
  CryptoRotation,
  CryptoShamir,
  CryptoPhishing,
  CryptoWhole,
} from '@/components/crypto-figures'
import {
  LlmLoop,
  LlmBpe,
  LlmMeaning,
  LlmQkv,
  LlmResidual,
  LlmMoe,
  LlmTraining,
  LlmDallas,
  LlmDepth,
  LlmProofTree,
  LlmVerify,
  LlmAgent,
} from '@/components/llm-animations'
import {
  LlmPipeline,
  LlmAttention,
  LlmSampling,
  LlmClock,
  LlmAddition,
  LlmScratchpad,
  LlmRl,
  LlmVoting,
} from '@/components/llm-figures'

/**
 * Interactive pieces an article can embed by writing the tag alone on a line,
 * e.g. `<CSVSDiagrams />`. Everything else is plain Markdown, so a stray "<" or
 * "{" typed in the CMS can't break the build the way it would with MDX.
 */
const embeds: Record<string, ComponentType> = {
  CSVSDiagrams,
  CryptoScene,
  CryptoKeySpace,
  CryptoNonce,
  CryptoPairs,
  CryptoCurve,
  CryptoMitm,
  CryptoChain,
  CryptoTls,
  CryptoEnvelope,
  CryptoPasskey,
  CryptoThreshold,
  CryptoHarvest,
  CryptoJourney,
  CryptoMap,
  CryptoHash,
  CryptoKeyPair,
  CryptoHalfKeys,
  CryptoSignature,
  CryptoRotation,
  CryptoShamir,
  CryptoPhishing,
  CryptoWhole,
  LlmLoop,
  LlmBpe,
  LlmMeaning,
  LlmQkv,
  LlmResidual,
  LlmMoe,
  LlmTraining,
  LlmDallas,
  LlmDepth,
  LlmProofTree,
  LlmVerify,
  LlmAgent,
  LlmPipeline,
  LlmAttention,
  LlmSampling,
  LlmClock,
  LlmAddition,
  LlmScratchpad,
  LlmRl,
  LlmVoting,
}
const embedLine = new RegExp(`^<(${Object.keys(embeds).join('|')}) />[ \\t]*$`, 'm')

const options = {
  mdxOptions: {
    format: 'md' as const,
    // Single $ stays literal: articles mention prices. Formulas use $$...$$.
    remarkPlugins: [remarkGfm, [remarkMath, { singleDollarTextMath: false }]],
    rehypePlugins: [
      rehypeRaw, // keep HTML written by hand, such as tables
      rehypeKatex,
      [
        rehypePrettyCode,
        { theme: 'github-light', keepBackground: false, defaultLang: 'plaintext' },
      ],
    ],
  },
}

export function ArticleBody({ source }: { source: string }) {
  // split() with a capture group alternates markdown, embed name, markdown...
  return (
    <div className="article">
      {source.split(embedLine).map((part, i) => {
        if (i % 2 === 1) {
          const Embed = embeds[part]
          return (
            <div key={i} className="embed">
              <Embed />
            </div>
          )
        }
        return (
          <Fragment key={i}>
            <MDXRemote source={part} options={options as any} />
          </Fragment>
        )
      })}
    </div>
  )
}
