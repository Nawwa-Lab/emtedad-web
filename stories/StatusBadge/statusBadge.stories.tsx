import { StatusBadge } from '@/components/StatusBadge'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'Components/StatusBadge',
  component: StatusBadge,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    shape: {
      control: 'radio',
      options: ['circle', 'pill'],
    },
    size: {
      control: 'radio',
      options: ['default', 'small'],
    },
    rating: {
      control: 'radio',
      options: ['basic', 'pro', 'elite', 'unrated'],
    },
  },
  args: {
    shape: 'circle',
    size: 'default',
    rating: 'elite',
  },
} satisfies Meta<typeof StatusBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Shapes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <StatusBadge {...args} shape="circle" rating="elite" />
      <StatusBadge {...args} shape="pill" rating="elite" />
    </div>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <StatusBadge {...args} size="default" rating="elite" />
      <StatusBadge {...args} size="small" rating="elite" />
    </div>
  ),
}

export const Ratings: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <StatusBadge {...args} rating="elite" />
      <StatusBadge {...args} rating="pro" />
      <StatusBadge {...args} rating="basic" />
      <StatusBadge {...args} rating="unrated" />
    </div>
  ),
}

export const PillRatings: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <StatusBadge {...args} shape="pill" rating="elite" />
      <StatusBadge {...args} shape="pill" rating="pro" />
      <StatusBadge {...args} shape="pill" rating="basic" />
      <StatusBadge {...args} shape="pill" rating="unrated" />
    </div>
  ),
}

export const AllVariants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <StatusBadge {...args} shape="circle" size="default" rating="elite" />
        <StatusBadge {...args} shape="pill" size="default" rating="elite" />
        <StatusBadge {...args} shape="circle" size="small" rating="elite" />
        <StatusBadge {...args} shape="pill" size="small" rating="elite" />
      </div>
      <div className="flex items-center gap-4">
        <StatusBadge {...args} shape="circle" size="default" rating="unrated" />
        <StatusBadge {...args} shape="pill" size="default" rating="unrated" />
        <StatusBadge {...args} shape="circle" size="small" rating="unrated" />
        <StatusBadge {...args} shape="pill" size="small" rating="unrated" />
      </div>
    </div>
  ),
}
