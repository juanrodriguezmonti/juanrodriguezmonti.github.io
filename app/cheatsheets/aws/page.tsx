import { Metadata } from "next"
import { Cheatsheet } from "@/components/cheatsheet"

export const metadata: Metadata = {
  title: "AWS Cheatsheet | Juan Rodriguez Monti",
  description: "Quick reference guide for AWS CLI commands and common operations",
}

const sections = [
  {
    title: "EC2",
    commands: [
      {
        command: "aws ec2 describe-instances",
        description: "List all EC2 instances",
      },
      {
        command: "aws ec2 run-instances --image-id ami-xxx --instance-type t2.micro",
        description: "Launch EC2 instance",
      },
      {
        command: "aws ec2 stop-instances --instance-ids i-xxx",
        description: "Stop EC2 instance",
      },
      {
        command: "aws ec2 terminate-instances --instance-ids i-xxx",
        description: "Terminate EC2 instance",
      },
      {
        command: "aws ec2 describe-security-groups",
        description: "List security groups",
      },
    ],
  },
  {
    title: "S3",
    commands: [
      {
        command: "aws s3 ls",
        description: "List all buckets",
      },
      {
        command: "aws s3 mb s3://bucket-name",
        description: "Create bucket",
      },
      {
        command: "aws s3 cp file.txt s3://bucket-name/",
        description: "Upload file",
      },
      {
        command: "aws s3 sync local-dir s3://bucket-name/",
        description: "Sync directory",
      },
      {
        command: "aws s3 rm s3://bucket-name/file.txt",
        description: "Delete file",
      },
    ],
  },
  {
    title: "IAM",
    commands: [
      {
        command: "aws iam list-users",
        description: "List IAM users",
      },
      {
        command: "aws iam create-user --user-name username",
        description: "Create IAM user",
      },
      {
        command: "aws iam attach-user-policy --user-name username --policy-arn arn:aws:iam::aws:policy/AdministratorAccess",
        description: "Attach policy to user",
      },
      {
        command: "aws iam create-access-key --user-name username",
        description: "Create access key",
      },
      {
        command: "aws iam list-roles",
        description: "List IAM roles",
      },
    ],
  },
  {
    title: "Lambda",
    commands: [
      {
        command: "aws lambda list-functions",
        description: "List Lambda functions",
      },
      {
        command: "aws lambda create-function --function-name name --runtime python3.9 --handler app.lambda_handler --zip-file fileb://function.zip",
        description: "Create Lambda function",
      },
      {
        command: "aws lambda invoke --function-name name --payload '{}' output.txt",
        description: "Invoke Lambda function",
      },
      {
        command: "aws lambda update-function-code --function-name name --zip-file fileb://function.zip",
        description: "Update Lambda code",
      },
      {
        command: "aws lambda delete-function --function-name name",
        description: "Delete Lambda function",
      },
    ],
  },
  {
    title: "CloudFormation",
    commands: [
      {
        command: "aws cloudformation list-stacks",
        description: "List CloudFormation stacks",
      },
      {
        command: "aws cloudformation create-stack --stack-name name --template-body file://template.yaml",
        description: "Create stack",
      },
      {
        command: "aws cloudformation update-stack --stack-name name --template-body file://template.yaml",
        description: "Update stack",
      },
      {
        command: "aws cloudformation describe-stacks --stack-name name",
        description: "Describe stack",
      },
      {
        command: "aws cloudformation delete-stack --stack-name name",
        description: "Delete stack",
      },
    ],
  },
  {
    title: "Route 53",
    commands: [
      {
        command: "aws route53 list-hosted-zones",
        description: "List hosted zones",
      },
      {
        command: "aws route53 create-hosted-zone --name domain.com --caller-reference $(date +%s)",
        description: "Create hosted zone",
      },
      {
        command: "aws route53 list-resource-record-sets --hosted-zone-id zone-id",
        description: "List DNS records",
      },
      {
        command: "aws route53 change-resource-record-sets --hosted-zone-id zone-id --change-batch file://changes.json",
        description: "Update DNS records",
      },
      {
        command: "aws route53 delete-hosted-zone --id zone-id",
        description: "Delete hosted zone",
      },
    ],
  },
]

export default function AWSCheatsheetPage() {
  return (
    <Cheatsheet
      title="AWS Cheatsheet"
      intro="Essential AWS CLI commands and common operations for cloud infrastructure management and deployment."
      sections={sections}
    />
  )
}
